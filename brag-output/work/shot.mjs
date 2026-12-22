import{createRequire}from'module';import fs from'fs';import{D}from'./mkdata.mjs';const{chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:400,height:1500},deviceScaleFactor:2});
const html=fs.readFileSync('page.html','utf8').replace('window.__D=/*DATA*/null','window.__D='+JSON.stringify(D({})));
await p.setContent(html);await p.waitForTimeout(800);await p.screenshot({path:'shot-page.png',fullPage:true});
for(const v of[-1,0,1,2,3,4,5]){await p.evaluate(v=>{__X.view=v;__X.tk=40;__X.ui()},v);await p.waitForTimeout(100);await p.locator('#o').screenshot({path:`shot-v${v}.png`})}
console.log(JSON.stringify(D({}).result).slice(0,300));await b.close();
