// Bundles the project's real art.js with a small hook appended so the video can drive time and scene.
import{buildSync}from'esbuild';import fs from'fs';import path from'path';
const src=fs.readFileSync('src/art.js','utf8')+`
;import{G as __G}from'./shared.js';__G['?']=['0110','1001','0001','0010','0100','0000','0100'];window.__X={set tk(v){tk=v},get tk(){return tk},set view(v){view=v},set play(v){play=v},set sel(v){sel=v},get sel(){return sel},set helm(v){helm=v},set smoke(v){smoke=v},SKINS,NAMES,SAMPLE,ui,draw,use,scene,avatar,wear,stills,
 set st(v){st=v},set night(v){night=v},set outside(v){outside=v},set label(v){label=v},textRects};`;
const out=buildSync({stdin:{contents:src,resolveDir:path.resolve('src'),sourcefile:'art.js'},bundle:true,format:'iife',write:false,charset:'utf8'}).outputFiles[0].text;
const html=fs.readFileSync('src/page.html','utf8').replace('/*BUNDLE*/',()=>out.replace(/<\/script/g,'<\\/script'));
fs.writeFileSync('brag-output/work/page.html',html);
fs.writeFileSync('brag-output/work/art-bundle.js',out);
console.log('ok');
