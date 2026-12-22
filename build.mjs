import{buildSync}from'esbuild';import fs from'fs';
const b=(f,o={})=>buildSync({entryPoints:[f],bundle:true,format:'iife',write:false,charset:'utf8',...o}).outputFiles[0].text;
const html=fs.readFileSync('src/page.html','utf8').replace('/*BUNDLE*/',()=>b('src/art.js',{minify:true}).replace(/<\/script/g,'<\\/script'));
const lic=fs.readFileSync('vendor/pixelfx/LICENSE','utf8').replace(/\*\//g,'');
const ascii=s=>JSON.stringify(s).replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
fs.writeFileSync('Hornet.js',`// Variables used by Scriptable.\n// These must be at the very top of the file. Do not edit.\n// icon-color: blue; icon-glyph: motorcycle;\n\n// Hornet: is it a good time to ride? Forecast by Open-Meteo (open-meteo.com), non-commercial use.\n/* Weather effects: pixelfx, https://github.com/patch-gg/pixelfx. Rain, snow and others adapted from Sprite Fusion, Copyright (c) 2026 Hugo Duprez, MIT.\n${lic}*/\nconst HTML = ${ascii(html)};\n${b('src/app.js',{globalName:'HORNET'})}await HORNET.done;\nScript.complete();\n`);console.log(Math.round(fs.statSync('Hornet.js').size/1024)+' KB');
