import t from'node:test';import a from'node:assert';import fs from'fs';import{G}from'../src/shared.js';
t('every letter used in a reason can be drawn',()=>{const s=fs.readFileSync(new URL('../src/rules.js',import.meta.url),'utf8');for(const[,w]of s.matchAll(/'([A-Z][a-zA-Z ]+)'/g))for(const c of w.toUpperCase())a.ok(c===' '||/[JQXZ]/.test(c)||G[c],c+' in '+w)});
