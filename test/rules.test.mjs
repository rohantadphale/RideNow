import test from 'node:test';import assert from 'node:assert/strict';import{judge}from'../src/rules.js';
const H=3600,T0=1800000000-1800000000%H,NOW=(T0+6*H+600)*1000;
// 6 past hours + 8 ahead; index 6 is now. set(name, slot, value) uses slot 0 = now
function wx(o={}){const n=14,f=v=>Array(n).fill(v),h={time:f(0).map((_,i)=>T0+i*H),temperature_2m:f(18),apparent_temperature:f(18),precipitation:f(0),snowfall:f(0),snow_depth:f(0),weather_code:f(1),wind_gusts_10m:f(20),visibility:f(20000),is_day:f(1)};
for(const[k,v]of Object.entries(o))for(const[s,x]of Object.entries(v)){if(s==='all')h[k]=f(x);else h[k][6+ +s]=x}return{hourly:h}}
const J=(o,now=NOW)=>judge(wx(o),now),feel=t=>({apparent_temperature:{all:t}});
test('bands use feels-like',()=>{for(const[t,v]of[[15,'prime'],[33,'prime'],[14,'good'],[10,'good'],[34,'good'],[9,'easy'],[6,'easy'],[5,'park'],[-3,'park']])assert.equal(J(feel(t)).verdict,v,String(t))});
test('scores the number shown',()=>{assert.equal(J(feel(9.6)).verdict,'good');assert.equal(J(feel(9.6)).feels,10)});
test('heat warning',()=>{assert.equal(J(feel(35)).heat,true);assert.equal(J(feel(30)).heat,false)});
test('ice uses air temperature',()=>{const r=J({temperature_2m:{all:2},apparent_temperature:{all:7}});assert.equal(r.verdict,'park');assert.equal(r.why,'Ice risk')});
test('rain value covers the hour before it',()=>{const r=J({precipitation:{1:.4}});assert.equal(r.slots[0].go,false);assert.equal(r.slots[0].why,'Rain')});
test('any rain is a no-go at any temperature',()=>{const r=J({...feel(25),weather_code:{all:51}});assert.equal(r.verdict,'park')});
test('wet road: 2 hours when warm and light, 4 otherwise',()=>{const go=o=>J(o).slots.map(s=>s.go?1:0).join('');
assert.equal(go({precipitation:{0:.5}}),'001111');assert.equal(go({precipitation:{0:.5},...feel(12)}),'000011');assert.equal(go({precipitation:{0:.5},is_day:{all:0}}),'000011');assert.equal(J({precipitation:{0:.5}}).why,'Wet road')});
test('hold off when a window opens, park when none',()=>{const r=J({precipitation:{0:.5}});assert.equal(r.verdict,'hold');assert.deepEqual(r.window,{from:2,to:6});assert.equal(J({weather_code:{all:63}}).verdict,'park')});
test('one good hour is not a window',()=>{const r=J({wind_gusts_10m:{1:80,2:80,4:80,5:80,6:80}});assert.equal(r.verdict,'park');assert.equal(r.window,null)});
test('rain within the hour makes now a no-go',()=>{const r=J({precipitation:{2:1}});assert.equal(r.slots[0].go,false);assert.equal(r.why,'Rain within the hour')});
test('later rain gives a time to be back',()=>{const r=J({precipitation:{4:1}});assert.equal(r.verdict,'prime');assert.equal(r.back,3)});
test('gusts warn from 40, stop above 65',()=>{assert.equal(J({wind_gusts_10m:{all:61}}).gust,61);assert.equal(J({wind_gusts_10m:{all:61}}).verdict,'prime');assert.equal(J({wind_gusts_10m:{all:65}}).verdict,'prime');assert.equal(J({wind_gusts_10m:{all:66}}).verdict,'park');assert.equal(J({wind_gusts_10m:{all:39}}).gust,null)});
test('storm, fog, snow, snow on the ground',()=>{for(const[o,w]of[[{weather_code:{all:95}},'Storm'],[{visibility:{all:150}},'Dense fog'],[{weather_code:{all:73}},'Snow'],[{snow_depth:{all:.04}},'Snow on the ground']])assert.equal(J(o).why,w)});
test('darkness changes nothing but the sky',()=>{const r=J({is_day:{all:0}});assert.equal(r.verdict,'prime');assert.equal(r.night,true)});
test('missing values are never rideable',()=>{assert.equal(J({apparent_temperature:{0:null}}).slots[0].go,false);assert.equal(J({wind_gusts_10m:{1:null}}).slots[0].why,'No data')});
test('saved data is read at the current hour',()=>{const r=J({precipitation:{3:1}},NOW+2*H*1000);assert.equal(r.slots[0].why,'Rain');assert.ok(r.slots.length<=6)});
test('data that has run out gives no verdict',()=>{assert.equal(J({},NOW+20*H*1000),null)});
test('verdict follows now, even if later is better',()=>{const r=J({apparent_temperature:{0:8,1:8,2:16,3:16,4:16,5:16}});assert.equal(r.verdict,'easy');assert.deepEqual(r.window,{from:2,to:6})});
