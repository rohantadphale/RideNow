// Ride rules. Pure functions, no Scriptable or page code. Temperatures scored are feels-like, rounded as shown.
// Open-Meteo reports rain and gusts for the hour BEFORE each timestamp, so the hour starting at i reads value i+1.
const HOUR=3600,num=v=>typeof v==='number'&&isFinite(v);
const isSnow=c=>(c>=71&&c<=77)||c===85||c===86,isWet=c=>c>=51&&c<=99;
export function judge(data,nowMs){
  const h=data.hourly,t=h.time,now=nowMs/1000;let n=-1;for(let i=0;i<t.length;i++)if(t[i]<=now)n=i;
  if(n<0||now-t[n]>=HOUR||n+2>=t.length)return null;
  const wet=i=>i>=0&&i<t.length&&((num(h.precipitation[i+1])&&h.precipitation[i+1]>=.1)||isWet(h.weather_code[i]));
  const slots=[];
  for(let i=n;i<n+6&&i+1<t.length;i++){
    const code=h.weather_code[i],air=h.temperature_2m[i],gust=h.wind_gusts_10m[i+1],raw=h.apparent_temperature[i],feels=num(raw)?Math.round(raw)+0:null;
    const known=num(raw)&&num(air)&&num(gust)&&num(code)&&num(h.precipitation[i+1]);
    let since=99;for(let j=i-1;j>=Math.max(0,i-5);j--)if(wet(j)){since=i-j-1;break}
    const dry=feels>=15&&h.is_day[i]?2:4,snowing=isSnow(code)||(num(h.snowfall[i+1])&&h.snowfall[i+1]>0);
    const why=!known?'No data':code>=95?'Storm':snowing?'Snow':wet(i)?'Rain':h.snow_depth[i]>=.01?'Snow on the ground':air<=3?'Ice risk':since<dry?'Wet road':num(h.visibility[i])&&h.visibility[i]<200?'Dense fog':gust>65?'Gusts '+Math.round(gust):feels<=5?'Too cold':null;
    slots.push({t:t[i],feels,air:num(air)?Math.round(air):null,gust:num(gust)?Math.round(gust):null,day:!!h.is_day[i],code,snow:snowing,rain:wet(i)&&!snowing,go:!why,why,score:why?0:feels<10?1:feels<15||feels>33?2:3});
  }
  const s0=slots[0];
  if(s0.go&&slots[1]&&(slots[1].rain||slots[1].snow))Object.assign(s0,{go:false,score:0,why:(slots[1].snow?'Snow':'Rain')+' within the hour'});
  let window=null;for(let a=0;a<slots.length;a++){let b=a;while(b<slots.length&&slots[b].score>=2)b++;if(b-a>=2&&(!window||b-a>window.to-window.from))window={from:a,to:b};if(b>a)a=b}
  const stop=slots.findIndex(s=>!s.go);
  return{verdict:s0.go?['','easy','good','prime'][s0.score]:window?'hold':'park',slots,window,why:s0.why,back:s0.go&&stop>0?stop:null,backWhy:s0.go&&stop>0?slots[stop].why:null,
    feels:s0.feels,air:s0.air,gust:s0.gust>=40?s0.gust:null,heat:s0.feels>33,night:!s0.day,outside:s0.snow||/^Snow/.test(s0.why||'')?'snow':s0.rain||/^(Rain|Storm)/.test(s0.why||'')?'rain':'dry'};
}
// Wind chill at 100 km/h (Environment Canada formula, meant for 10 degrees C and below)
export const chill=air=>air>10?null:Math.round(13.12+.6215*air-11.37*100**.16+.3965*air*100**.16);
export const clock=(sec,h24)=>{const h=new Date(sec*1000).getHours();return h24?String(h).padStart(2,'0')+':00':(h%12||12)+(h<12?' AM':' PM')};
export function lines(r,h24){const c=i=>clock(i<r.slots.length?r.slots[i].t:r.slots[r.slots.length-1].t+3600,h24);
  if(r.verdict==='hold')return[r.why,'Go at '+c(r.window.from)];
  if(r.verdict==='park')return[r.why,'No good window yet'];
  const main=r.back?r.backWhy+' at '+c(r.back)+', be back by then':r.verdict==='easy'&&r.window?'Better from '+c(r.window.from):'Clear for the next '+r.slots.length+' hours';
  return[r.gust?'Gusts '+r.gust+' km/h':r.heat?'Heat warning':null,main]}
