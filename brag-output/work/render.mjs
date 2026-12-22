import{createRequire}from'module';import fs from'fs';import{D}from'./mkdata.mjs';
const{chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');
const d=D({precipitation:{4:1,5:1},weather_code:{3:61,4:61}});
fs.writeFileSync('pageA.html',fs.readFileSync('page.html','utf8').replace('window.__D=/*DATA*/null','window.__D='+JSON.stringify(d)));
const mode=process.argv[2]||'stills';
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://127.0.0.1:8765/video.html');await p.evaluate(()=>window.ready);
const shot=async(t,f)=>{await p.evaluate(t=>renderAt(t),t);await p.screenshot({path:f,type:'png'})};
if(mode==='stills'){fs.mkdirSync('stills',{recursive:true});for(const t of process.argv.slice(3).map(Number))await shot(t,'stills/t'+t.toFixed(2)+'.png')}
else{fs.mkdirSync('frames',{recursive:true});const N=Math.round(20.8*30);for(let i=0;i<N;i++)await shot(i/30,'frames/f'+String(i).padStart(4,'0')+'.png');console.log('frames',N)}
console.log('errors',errs);await b.close();
