import{judge,clock,lines}from'./rules.js';import{textRects,stripRects,show,NAME}from'./shared.js';
const VERSION='1.3',ART='1.2',fm=FileManager.local(),dir=fm.joinPath(fm.documentsDirectory(),'hornet');
if(!fm.fileExists(dir))fm.createDirectory(dir);
const at=n=>fm.joinPath(dir,n),sleep=ms=>new Promise(r=>Timer.schedule(ms,false,r)),msg=e=>String((e&&e.message)||e).slice(0,140);
const read=(n,d)=>{try{return fm.fileExists(at(n))?JSON.parse(fm.readString(at(n))):d}catch(e){return d}},write=(n,v)=>fm.writeString(at(n),JSON.stringify(v));
const settings=()=>({unit:'C',...read('settings.json',{})}),h24=()=>{try{const f=new DateFormatter();f.useNoDateStyle();f.useShortTimeStyle();return/15/.test(f.string(new Date(2026,0,1,15,0)))}catch(e){return false}};
const limit=(p,ms,what)=>Promise.race([p,sleep(ms).then(()=>{throw new Error(what+' took too long')})]);

// ---- Weather: fetched again after 10 seconds, so every tap on Refresh gets a new forecast, last good copy if location or network fails
async function fetchWeather(){
  let p=read('place.json',null);const here=p&&Date.now()-(p.at||0)<600000; // moved less than 10 minutes ago: skip the slow location step
  if(!here)try{Location.setAccuracyToKilometer();const q=await limit(Location.current(),6000,'Location');p={lat:+q.latitude.toFixed(2),lon:+q.longitude.toFixed(2),at:Date.now()};write('place.json',p)}
  catch(e){p=read('place.json',null);if(!p)throw new Error('No location. Allow it in Settings > Apps > Scriptable.')}
  const q=new Request('https://api.open-meteo.com/v1/forecast?latitude='+p.lat+'&longitude='+p.lon+'&hourly=temperature_2m,apparent_temperature,precipitation,snowfall,snow_depth,weather_code,wind_gusts_10m,visibility,is_day&past_hours=6&forecast_hours=12&timeformat=unixtime&timezone=GMT&wind_speed_unit=kmh');
  q.timeoutInterval=9;const data=await limit(q.loadJSON(),10000,'The forecast');
  if(!data||!data.hourly||!Array.isArray(data.hourly.time))throw new Error('The forecast was incomplete');
  const w={at:Date.now(),data};write('weather.json',w);return w}
async function now(){
  let w=read('weather.json',null),error=null;const age=w?Date.now()-w.at:Infinity;
  if(age>10000)try{w=await fetchWeather()}catch(e){error=msg(e)}
  if(!w)return{result:null,error,old:Date.now()};
  const old=Date.now()-w.at;return{result:old>3*3600000?null:judge(w.data,Date.now()),error:old>3*3600000?'Weather is more than 3 hours old. '+(error||''):error,old}}
const ageText=ms=>ms<120000?'just now':ms<3600000?Math.round(ms/60000)+' min ago':(ms/3600000).toFixed(1)+' h ago';

// ---- Pages
const page=d=>HTML.replace('/*DATA*/null',()=>JSON.stringify(d).replace(/</g,'\\u003c'));
const base=()=>({rider:read('rider.json',null),bike:read('bike.json',null),unit:settings().unit,h24:h24()});
async function drawStills(){const wv=new WebView();await wv.loadHTML(page(base()));const all=JSON.parse(await wv.evaluateJavaScript('window.__h.stills()',false));for(const k in all)fm.writeImage(at(k+'.png'),Image.fromData(Data.fromBase64String(all[k])));write('stills.json',{v:ART})}
const ready=()=>(read('stills.json',{}).v===ART);
async function openView(){
  const n=await now(),wv=new WebView();
  await wv.loadHTML(page({...base(),result:n.result,error:n.error,age:n.result?ageText(n.old):null}));
  let open=true,changed=false;const shown=wv.present(true).then(()=>{open=false;return null});
  await sleep(1200); // running code in the page before it is on screen leaves it black
  while(open){const r=await Promise.race([wv.evaluateJavaScript("(function(){var b=document.getElementById('save');b.disabled=false;b.onclick=function(){b.disabled=true;document.getElementById('tmsg').textContent='Saved. Close this to update your widget.';completion(window.__h.rider())}})();1",true),shown]);if(!r)break;fm.writeString(at('rider.json'),r);changed=true}
  await shown;if(changed||!ready())await drawStills()}
async function changeBike(){
  const a=new Alert();a.title='Your bike photo';a.message='Use a side-on photo. In Photos, hold your finger on the bike and save the cutout first: it looks much cleaner. Which way does the bike face?';a.addAction('Right');a.addAction('Left');if(fm.fileExists(at('bike.json')))a.addDestructiveAction('Go back to the Hornet');a.addCancelAction('Cancel');
  const c=await a.presentSheet();if(c<0)return;if(c===2){fm.remove(at('bike.json'));await drawStills();return tell('Done','The Hornet is back.')}
  const im=await Photos.fromLibrary(),k=Math.min(1,480/Math.max(im.size.width,im.size.height)),d=new DrawContext();d.size=new Size(Math.round(im.size.width*k),Math.round(im.size.height*k));d.opaque=false;d.respectScreenScale=false;d.drawImageInRect(im,new Rect(0,0,d.size.width,d.size.height));
  const b=Data.fromPNG(d.getImage()).toBase64String(),wv=new WebView();await wv.loadHTML(page(base()));
  const r=await limit(wv.evaluateJavaScript('window.__h.bikeFrom('+JSON.stringify(b)+','+(c===1)+',function(v){completion(v)});1',true),20000,'The photo');
  if(!r||r==='null')return tell("Couldn't find the bike",'Try a cutout, or a photo with a plain background.');
  fm.writeString(at('bike.json'),r);await drawStills();await(await homeWidget('medium')).presentMedium()}
async function tell(t,m){const a=new Alert();a.title=t;a.message=m;a.addAction('OK');await a.presentAlert()}

// ---- Widget pictures. At most 266,000 pixels each: bigger ones can turn the widget black.
const key=r=>r.verdict==='hold'||r.verdict==='park'?r.outside:r.verdict+(r.night?'N':'');
function picture(r,small,unit,h){
  const W=small?516:728,H=small?516:344,k=small?6:4,d=new DrawContext();d.size=new Size(W,H);d.opaque=true;d.respectScreenScale=false;
  const put=(q,oy=0)=>{for(const[x,y,w,b,c,o]of q){d.setFillColor(new Color(c,o==null?1:o));d.fillRect(new Rect(x*k,(y+oy)*k,w*k,b*k))}};
  d.setFillColor(new Color('#12151c'));d.fillRect(new Rect(0,0,W,H));
  d.drawImageInRect(fm.readImage(at((small?'small-':'medium-')+key(r)+'.png')),new Rect(0,0,W,small?516:256));
  const t=show(r.feels,unit)+'°'+unit;
  put(textRects(NAME[r.verdict],small?8:8,small?6:6,1));
  if(small)put(textRects('FEELS '+t,8,15,1));else{put(textRects(t,8,17,2));put(textRects('FEELS',8,35,1));
    if(r.verdict==='hold'||r.verdict==='park'){let q=[''];for(const x of String(r.why||'').toUpperCase().split(' '))if((q[q.length-1]+' '+x).trim().length>10)q.push(x);else q[q.length-1]=(q[q.length-1]+' '+x).trim();q.slice(0,2).forEach((x,i)=>x&&put(textRects(x,8,45+i*9,1)))}
    put(stripRects(r.slots,182),64);
    d.setFont(Font.mediumSystemFont(22));d.setTextAlignedCenter();r.slots.forEach((s,i)=>{d.setTextColor(new Color(s.go?'#ffffff':'#a9b3c2'));d.drawTextInRect(i?clock(s.t,h):'Now',new Rect(i*W/6,315,W/6,28))})}
  return d.getImage()}
function plain(w,head,body){w.backgroundColor=new Color('#12151c');const a=w.addText(head);a.font=Font.boldSystemFont(15);a.textColor=Color.white();a.minimumScaleFactor=.7;w.addSpacer(4);const b=w.addText(body);b.font=Font.systemFont(12);b.textColor=new Color('#c4cad8');b.minimumScaleFactor=.7}
// ---- Refresh button. Scriptable 1.8 redraws the widget in place; older versions open the app instead.
// The tap area needs a fixed size and a background, or it does nothing. The script is not told what was tapped.
const ARROW=['...#####..#','..#.....#.#','.#.......##','#......####','#..........','#..........','#.........#','#.........#','.#.......#.','..#.....#..','...#####...'];
function refresh(row,made,h,plainOne){
  if(plainOne&&typeof row.addRefreshButton==='function'){const x=row.addText(new Date(made).toTimeString().slice(0,8)+' ');x.font=Font.mediumSystemFont(9);x.textColor=Color.white();row.addRefreshButton('Refresh');return}
  const b=row.addStack(),d=new DrawContext(),t=new Date(made);b.size=new Size(42,42);b.backgroundColor=new Color('#12151c',.88);b.cornerRadius=10;b.layoutVertically();b.centerAlignContent();b.spacing=3;
  d.size=new Size(44,44);d.opaque=false;d.respectScreenScale=false;d.setFillColor(new Color('#ffffff'));ARROW.forEach((q,y)=>[...q].forEach((c,x)=>{if(c==='#')d.fillRect(new Rect(x*4,y*4,4,4))}));
  const i=b.addImage(d.getImage());i.imageSize=new Size(15,15);
  const x=b.addText((h?t.getHours():t.getHours()%12||12)+':'+[t.getMinutes(),t.getSeconds()].map(v=>String(v).padStart(2,'0')).join(':'));x.font=Font.mediumSystemFont(9);x.textColor=Color.white();x.lineLimit=1;x.minimumScaleFactor=.6;
  if(typeof b.setAction==='function')b.setAction('Refresh the forecast',{id:'refresh'});else b.url='scriptable:///run/'+encodeURIComponent(Script.name())+'?view=1'}
async function homeWidget(family,param){
  const w=new ListWidget(),u=settings().unit,h=h24(),lock=/^accessory/.test(family||''),link='scriptable:///run/'+encodeURIComponent(Script.name())+'?view=1';w.refreshAfterDate=new Date(Date.now()+15*60000);
  try{const n=await now(),r=n.result;
    if(lock||/nobutton/i.test(param||''))w.url=link; // with a button, a link on the whole widget can swallow the tap
    const two=/button2/i.test(param||''),button=!/nobutton/i.test(param||'')&&!lock,corner=()=>{if(!button)return;const q=w.addStack();q.addSpacer();refresh(q,Date.now()-n.old,h,two);w.addSpacer()};
    if(!r){plain(w,'No ride verdict',n.error||'Open Hornet to load the weather.');w.addSpacer();if(button&&family!=='small'){const q=w.addStack();q.addSpacer();refresh(q,n.old>1e12?Date.now():Date.now()-n.old,h,two)}return w}
    const title=NAME[r.verdict][0]+NAME[r.verdict].slice(1).toLowerCase(),[why,main]=lines(r,h),feels='Feels '+show(r.feels,u)+'°'+u,low='f'+feels.slice(1),say=[why,main].filter(Boolean).join('. ');
    if(family==='accessoryInline'){w.addText(title+', '+low);return w}
    if(family==='accessoryCircular'){w.addAccessoryWidgetBackground=true;const a=w.addText(show(r.feels,u)+'°');a.font=Font.boldSystemFont(18);a.centerAlignText();const b=w.addText({prime:'Prime',good:'Good',easy:'Easy',hold:'Hold',park:'Park'}[r.verdict]);b.font=Font.mediumSystemFont(10);b.centerAlignText();return w}
    if(lock){const a=w.addText(title);a.font=Font.boldSystemFont(16);for(const q of[feels+(r.gust?', gusts '+r.gust:''),r.verdict==='park'?why:main]){const b=w.addText(q);b.font=Font.systemFont(13);b.lineLimit=1;b.minimumScaleFactor=.7}return w}
    if(!ready()||/^text$/i.test(param||'')){plain(w,title+', '+low,say+(ready()?'':'. Open Hornet once to draw your rider.'));return w}
    const small=family==='small',big=family==='large'||family==='extraLarge',im=picture(r,small,u,h);
    if(!big){w.setPadding(6,6,6,6);w.backgroundImage=im;corner();if(button&&!small){const go=w.addStack();go.size=new Size(330,96);go.backgroundColor=new Color('#ffffff',.01);go.url=link;go.addSpacer()}return w}
    w.backgroundColor=new Color('#12151c');w.setPadding(0,0,14,0);const i=w.addImage(im);if(button)i.url=link;i.applyFittingContentMode();w.addSpacer(10);
    const s=r.slots[0],t=w.addStack();t.layoutVertically();t.setPadding(0,18,0,18);const top=t.addStack();top.centerAlignContent();const a=top.addText(say);a.font=Font.boldSystemFont(16);a.textColor=Color.white();a.minimumScaleFactor=.7;if(button){top.addSpacer();refresh(top,Date.now()-n.old,h,two)}t.addSpacer(10);
    for(const[l,v]of[['Air temperature',show(s.air,u)+'°'+u],['Gusts',s.gust+' km/h'],['Updated',ageText(n.old)]]){const q=t.addStack(),x=q.addText(l);x.font=Font.systemFont(14);x.textColor=new Color('#a9b3c2');q.addSpacer();const y=q.addText(v);y.font=Font.mediumSystemFont(14);y.textColor=Color.white();t.addSpacer(6)}w.addSpacer();return w
  }catch(e){const v=new ListWidget();plain(v,'Hornet had a problem',msg(e));return v}}

async function menu(){
  const s=settings(),a=new Alert();a.title='Hornet '+VERSION;a.message=typeof new ListWidget().addStack().setAction==='function'?'Refresh button: supported':'Refresh button: not supported. Update Scriptable in the App Store.';a.addAction('Next 6 hours and rider');a.addAction('Preview small widget');a.addAction('Preview medium widget');a.addAction('Preview large widget');a.addAction('Use my own bike photo');a.addAction('Switch to °'+(s.unit==='C'?'F':'C'));a.addCancelAction('Close');
  const c=await a.presentSheet();if(c<0)return;
  if(c===0)await openView();else if(c<4){if(!ready())await drawStills();const f=['small','medium','large'][c-1],w=await homeWidget(f);await(f==='small'?w.presentSmall():f==='medium'?w.presentMedium():w.presentLarge())}else if(c===4)await changeBike();else{write('settings.json',{...s,unit:s.unit==='C'?'F':'C'});await tell('Done','Temperatures now show in °'+(s.unit==='C'?'F':'C')+'.')}}
async function main(){
  if(config.runsInWidget||config.runsInAccessoryWidget){Script.setWidget(await homeWidget(config.widgetFamily,args.widgetParameter));return}
  try{if(!ready())await drawStills();if(args.queryParameters&&args.queryParameters.view)await openView();else await menu()}catch(e){if(!/cancel/i.test(msg(e)))await tell('Hornet had a problem',msg(e))}}
export const done=main();
