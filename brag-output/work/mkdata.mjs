import{judge}from'../../src/rules.js';
export function wx(o={}){const t0=Date.UTC(2026,5,13,15)/1000-6*3600,n=18;const base={temperature_2m:19,apparent_temperature:19,precipitation:0,snowfall:0,snow_depth:0,weather_code:1,wind_gusts_10m:20,visibility:20000,is_day:1};
const h={};for(const k in base)h[k]=Array(n).fill(base[k]);h.time=[...Array(n)].map((_,i)=>t0+i*3600);
for(const k in o){if(typeof o[k]==='object')for(const s in o[k])h[k][6+ +s]=o[k][s];else h[k]=Array(n).fill(o[k])}return{hourly:h}}
export const NOW=Date.UTC(2026,5,13,15,10)*1;
export const D=(o)=>({result:judge(wx(o),NOW),unit:'C',h24:false,age:'just now'});
