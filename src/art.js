import{textRects,stripRects,show,NAME,RATE}from'./shared.js';import{chill,clock,lines}from'./rules.js';
import{createFrame,createFx,composite}from'../vendor/pixelfx/src/core/index.js';
import*as rain from'../vendor/pixelfx/src/fx/weather/rain.js';import*as snow from'../vendor/pixelfx/src/fx/weather/snow.js';
import*as leaves from'../vendor/pixelfx/src/fx/weather/falling-leaves.js';import*as petals from'../vendor/pixelfx/src/fx/weather/cherry-blossoms.js';
let st=0,helm=0,hair=0,shade=0,sty=3,smoke=0,play=!(document.documentElement.hasAttribute('data-reduce-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches);
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mod=(a,n)=>((a%n)+n)%n;

const BIKE=[".............................................1122.....................", ".............................................2211.....................", ".............................................22112....................", "...................................333444433211112....12..............", ".....993222333....................3344333333211322211112..............", ".....9933122222222..............344433333332221311211112..............", "......111121111111.............3343333333332771311111777..............", ".......11111111111............33333333333332277811121177..............", ".........1111111111..........3333333333333888888111211177.............", "............111111112222.....222222222211788888881112111777...........", "..............111111122222333222222332117777888771112111227...........", "................1111111223333332333222111117888888111111111...........", ".................1111221133333333322111111111187771111111111..........", ".................22111122233333322111112222111117771112...............", "...................211112233311112111122222211112177112...............", "........5..........22112222223331111112222211112211.112...............", ".......55522.......55122222122331111133222211332222..112..............", ".......5522244..55555.2111311331111122322211131111...11222222.........", ".......52222555...22...13332233133333233211111111....1112222211.......", "........22222555........2233313333332223311211111...11212122111.......", "........22222255...1.....22221333333322111121111...112211122..........", ".........22222255..1111552222133331333313311111........21812..........", "..........222222551111155555212223111331133111.........21812..........", "............22222511111255522211111112221321B1..........22522.........", ".............2222552222225522212111112111221BB.........AA2522.........", "..............222555222225552212222112122211BB.........AA1122.........", "...............22255551155512212222211122111B...........11122.........", ".................222555444111211111111111161B............1111.........", "...................2224455551221666666666666.............2222.........", "...................11..455554116666666666666..........................", "........................445542666666666666666.........................", "..........................4422224444444411166.........................", "................................222222222..111........................", "......................................................................", "......................................................................", "......................................................................", "......................................................................", "......................................................................", "......................................................................"];
const BP=['','#141620','#303544','#5c6478','#8c96aa','#d0d6e0','#183068','#2c60b8','#68a8f0','#e83830','#f8a020','#a87448'];
const K0='#0c0e18';
const S=[{sp:5.5,pose:0,sky:['#3cbcfc','#a4e4fc'],hill:['#58c8a0','#00a844'],tree:'#007838',gr:['#80d010','#00a800'],rd:['#787c88','#585c68'],cl:['#fcfcfc','#a4e4fc']},
{sp:3,pose:1,sky:['#f87858','#fcc088'],hill:['#c06078','#803868'],tree:'#582850',gr:['#a85040','#783038'],rd:['#685868','#504454'],cl:['#fce0a8','#f87858']},
{sp:1.6,pose:2,sky:['#88acc8','#c4d8e4'],hill:['#a0b8c8','#7498a4'],tree:'#48707c',gr:['#a8b48c','#7c8c6c'],rd:['#6c7480','#545c68'],cl:['#f0f4f8','#a8c0d0']}];
const NIGHT={sky:['#101838','#283468'],hill:['#2c4070','#1c2c50'],tree:'#101c38',gr:['#285048','#1c3838'],rd:['#3c4258','#2c3044'],cl:['#404c88','#28346c']};
const GARAGE={snow:{sky:['#182048','#303c70'],hill:['#506098','#8898c8'],tree:'#38487c',gr:['#f8f8f8','#b8c8e8'],rd:['#98a8c8','#7888b0'],cl:['#404c88','#28346c']},rain:{sky:['#202c44','#384860'],hill:['#34465c','#283848'],tree:'#1c2c3c',gr:['#34504c','#263c3c'],rd:['#3c4454','#2e3642'],cl:['#586c84','#40506a']},dry:{sky:['#182048','#303c70'],hill:['#38508c','#28406c'],tree:'#1c305c',gr:['#30604c','#244838'],rd:['#505868','#404858'],cl:['#404c88','#28346c']}};
let night=false,outside='dry',label=null;
const pick=()=>st===3?{sp:0,pose:3,...GARAGE[outside]}:night?{...S[st],...NIGHT}:S[st];
// 8-bit sprite: a grid of palette colors, flat fills only, one black outline round the whole thing
const SW=100,SH=76,OX=22,OY=70;
function sprite(){const g=new Array(SW*SH).fill('');const o={
px(x,y,c,w=1,h=1){if(o.ax!=null)x=2*o.ax-x-(w-1);x=Math.round(OX+x+(o.dx||0));y=Math.round(OY+y+(o.dy||0));for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(x+i>=0&&x+i<SW&&y+j>=0&&y+j<SH)g[(y+j)*SW+x+i]=c;return o},
map(rows,x,y,pal){rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!='.')o.px(x+i,y+j,pal[c])}));return o},
line(a,b,c,d,w,f){const n=Math.max(Math.abs(c-a),Math.abs(d-b),1);for(let i=0;i<=n;i++)o.px(Math.round(a+(c-a)*i/n)-(w>>1),Math.round(b+(d-b)*i/n)-(w>>1),f,w,w);return o},
ring(x,y,r,q,f){for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){const d=Math.hypot(i,j);if(d<=r&&d>q)o.px(x+i,y+j,f)}return o},
done(edge){for(let i=0;i<g.length;i++)if(g[i]=='#7848d1'){const q=Math.sin((i%SW)*12.99+(i/SW|0)*78.23)*43758.5,u=q-Math.floor(q);if(u<.2)g[i]=['#f8d030','#40d0b0','#f870b0','#f8f8f8'][Math.floor(u*20)]}if(edge==='')edge='#00000000';const c=document.createElement('canvas');c.width=SW;c.height=SH;const x=c.getContext('2d');g.forEach((v,i)=>{const X=i%SW,Y=i/SW|0;if(v){x.fillStyle=v;x.fillRect(X,Y,1,1)}else if((X&&g[i-1])||(X<SW-1&&g[i+1])||g[i-SW]||g[i+SW]){x.fillStyle=edge;x.fillRect(X,Y,1,1)}});return c}};return o}
function wheel(o,x,an){const y=-11;for(let i=0;i<5;i++){const a=an+i*1.2566;o.line(x,y,x+Math.cos(a)*8,y+Math.sin(a)*8,1,BP[4])}
o.ring(x,y,10.6,8.4,BP[1]).ring(x,y,8.4,7.5,BP[3]).ring(x,y,4.6,3.4,BP[5]).ring(x,y,1.5,-1,BP[3]);[[-6,-8],[-5,-9],[-4,-9],[-3,-10],[-2,-10],[-7,-7]].forEach(q=>o.px(x+q[0],y+q[1],BP[2]))}
let ownBike=null;
function bike(o,s,t){if(ownBike){o.map(ownBike.rows,0,-ownBike.rows.length,ownBike.pal);return}const an=t*s.sp*.09;wheel(o,10,an);wheel(o,59,an+.6);o.line(53,-24,59,-11,2,BP[4]);o.line(12,-11,24,-14,2,BP[2]);
o.map(BIKE,0,-BIKE.length,Object.fromEntries([...'.123456789AB'].map((c,i)=>[c,BP[i]])));if(s.pose==3)o.line(29,-6,25,0,1,BP[4])}
function mirror(o){if(ownBike)return;o.px(47,-39,BP[2],4,2).px(51,-41,BP[2],1,2).px(51,-44,BP[1],5,3).px(52,-43,BP[8],3,1)}
const PART={
helmet:[{n:'Angular blue',k:'ang',p:{R:'#2c60b8',r:'#68a8f0',D:'#183068',L:'#f8f8f8',V:'#f87820',W:'#fce8a8'}},{n:'Race red',k:'ang',p:{R:'#e83830',r:'#f89080',D:'#901820',L:'#f8f8f8',V:'#3858a8',W:'#a4e4fc'}},{n:'Adventure peak',k:'adv',p:{R:'#ece4d0',r:'#ffffff',D:'#a08c68',L:'#f87820',V:'#28888c',W:'#c8f8f0'}},{n:'Open-face retro',k:'open',p:{R:'#e0c890',r:'#fff0c8',D:'#987848',L:'#a83028',V:'#e8a838',W:'#fff0c0'}},{n:'Neon visor',k:'neon',p:{R:'#2c2c40',r:'#5c5c80',D:'#161622',L:'#30e8e0',V:'#30e8e0',W:'#e0ffff'}},{n:'Watermelon',k:'open',p:{R:'#28a048',r:'#88e890',D:'#146030',L:'#f04858',V:'#f04858',W:'#ffd0d0'}},{n:'Party hat',k:'party',p:{R:'#f8f0f8',r:'#ffffff',D:'#b8a8c8',L:'#e848a0',V:'#40a8f0',W:'#e0f8ff',Y:'#f8d030',P:'#40c0a0'}}],
jacket:[{n:'Black leather',f:'moto',a:'#343a4c',b:'#1c202c',h:'#747e96',r:'#e83830',z:'#d0d6e0',t:'#d0d6e0'},{n:'Race suit',f:'race',a:'#e4e8f0',b:'#8c98b0',h:'#ffffff',r:'#e83830',z:'#e83830',t:'#20222e'},{n:'Touring',f:'adv',a:'#b89868',b:'#745838',h:'#e0c898',r:'#f87820',z:'#50402c',t:'#50583c'},{n:'Suede + scarf',f:'cafe',a:'#984c28',b:'#5c2c18',h:'#cc8450',r:'#984c28',z:'#e8c070',t:'#f4e8cc'},{n:'Neon hoodie',f:'hood',a:'#5c40b0',b:'#38207c',h:'#947cf0',r:'#30e8e0',z:'#30e8e0',t:'#38207c'},{n:'Beach top',f:'swim',bare:1,r:'#e83878'},{n:'Birthday suit',f:'party',a:'#7848d1',b:'#48288c',h:'#a888f0',r:'#7848d1',z:'#f8d030',t:'#f8f8f8'}],
pants:[{n:'Blue jeans',a:'#5070b0',b:'#304678',h:'#88a8e0'},{n:'Race leathers',f:'slider',a:'#e4e8f0',b:'#8c98b0',h:'#ffffff',r:'#e83830'},{n:'Cargo + pads',f:'pad',a:'#7c7450',b:'#4c4830',h:'#b4a878',r:'#383828'},{n:'Black denim',a:'#444a60',b:'#282c3c',h:'#78809c'},{n:'Striped joggers',f:'stripe',a:'#303048',b:'#1a1a2a',h:'#50507c',r:'#30e8e0'},{n:'Swimwear',f:'swim',bare:1,r:'#e83878'},{n:'Birthday pants',f:'party',a:'#7848d1',b:'#48288c',h:'#a888f0'}],
boots:[{n:'Tall buckle',tall:1,c:'#643c28',h:'#b07848',d:'#4c2c1e',e:'#7c4c34',k:'#d0d6e0',s:'#38201c',o:'#1c1418'},{n:'Race boots',tall:1,c:'#e83830',h:'#f8f8f8',d:'#a02028',e:'#e87068',k:'#20222e',s:'#901820',o:'#20222e'},{n:'Adventure',tall:1,c:'#50505c',h:'#a0a0b0',d:'#383844',e:'#70707c',k:'#f87820',s:'#24242c',o:'#101014'},{n:'Chelsea',c:'#7c4824',h:'#c08048',d:'#58301c',e:'#8c5834',k:'#7c4824',s:'#40200f',o:'#1c1418'},{n:'High-tops',c:'#f0f0f8',h:'#ffffff',d:'#b0b4cc',e:'#e0e4f0',k:'#e848a0',s:'#e848a0',o:'#30e8e0'},{n:'Flip-flops',bare:1,k:'#f8d030',s:'#f8d030',o:'#30a8e8'},{n:'Party shoes',c:'#f8d030',h:'#fff0a0',d:'#b89018',e:'#e0b828',k:'#e848a0',s:'#e848a0',o:'#a02870'}],
hair:[{n:'Short'},{n:'Mohawk'}],length:[{n:'Bob'},{n:'Shoulder'},{n:'Long'},{n:'Ponytail'}],eyes:[{n:'Brown',I:'#7c4420'},{n:'Blue',I:'#2880e8'},{n:'Green',I:'#20a050'},{n:'Hazel',I:'#b08028'},{n:'Grey',I:'#7888a0'}],color:[{n:'Brown',H:'#301820',h:'#784038'},{n:'Black',H:'#14141e',h:'#444a64'},{n:'Blond',H:'#a07020',h:'#f0cc68'},{n:'Copper',H:'#8c3018',h:'#dc6c38'}],
glasses:[{n:'Black shades',G:'#101018',W:'#a4e4fc'},{n:'Amber shades',G:'#e08818',W:'#fff0b0'},{n:'None'}],
skin:[{n:'Light',S:'#fcd8b0',s:'#d89c70',m:'#b86858',z:'#c4a084'},{n:'Tan',S:'#f8b878',s:'#c87840',m:'#a85838',z:'#9a6a4c'},{n:'Brown',S:'#b87848',s:'#845028',m:'#703828',z:'#6c4830'},{n:'Deep',S:'#804c2c',s:'#54301c',m:'#4c2018',z:'#40281c'}]};
const mk=(kit,hair,length,color,eyes,glasses,skin,body)=>({helmet:kit,jacket:kit,pants:kit,boots:kit,hair,length,color,eyes,glasses,skin,body});
const NAMES=['Rebel','Racer','Explorer','Café','Neon','Beach day','Birthday suit'],EGG=['helmet','jacket','pants','boots'],SKINS=[[mk(0,0,2,0,0,0,1,0),mk(1,0,3,2,1,2,0,0),mk(2,0,1,1,0,0,2,0),mk(3,0,0,3,2,0,0,0),mk(4,1,2,1,4,0,3,0),mk(5,0,2,2,1,0,1,0),mk(6,1,2,0,2,2,0,0)],[mk(0,0,2,0,2,2,1,1),mk(1,0,3,2,1,2,0,1),mk(2,0,1,1,3,2,2,1),mk(3,0,0,3,2,0,0,1),mk(4,1,2,1,4,2,3,1),mk(5,0,2,2,1,0,1,1),mk(6,0,3,3,2,2,0,1)]];
let body=0,len=2;
let J,P,B,P1,P2,BO,BH,BK;
function wear(q){const sk=PART.skin[q.skin],un=v=>v.bare?{...v,a:sk.S,b:sk.s,h:sk.S,z:sk.S,t:sk.S,c:sk.S,d:sk.s,e:sk.s}:v;J=un(PART.jacket[q.jacket]);P=un(PART.pants[q.pants]);B=un(PART.boots[q.boots]);P1=P.a;P2=P.b;BO=B.c;BH=B.h;BK=B.k;hair=q.hair;body=q.body;len=q.length;HP.I=PART.eyes[q.eyes].I;HP.q=q.skin>1?'#b83048':'#d04058';shade=q.glasses==2?1:0;const c=PART.color[q.color],k=PART.skin[q.skin],g=PART.glasses[q.glasses];Object.assign(HP,{H:c.H,h:c.h,S:k.S,s:k.s,m:k.m,z:k.z,T:q.jacket==4?'#30e8e0':'#e83830',t:q.jacket==4?'#c0fff8':'#f88868'});Object.assign(HP,g.G?{G:g.G,W:g.W}:{W:'#f8f8f8'});HEL=PART.helmet[q.helmet]}
const HP={H:'#301820',h:'#784038',S:'#f8b878',s:'#c87840',G:'#101018',W:'#a4e4fc',M:'#a03028',R:'#2c60b8',r:'#68a8f0',D:'#183068',L:'#f8f8f8',m:'#a85838',z:'#9a6a4c',T:'#e83830',t:'#f88868',E:'#201018'};
const E='...........',SIDE={
face:[E,E,E,'....SSSSS..','....SSSSS..','..SSSSSSSS.','..sSSSSSSS.','..ssSSSSSSS','...SSSSSSS.','...SSSSmm..','....SSSSS..','.....ss....'],
shade:[E,E,E,E,E,'..GGGGGGGG.','.....GGWGG.','.....GGGG..'],eyes:[E,E,E,E,E,'......HHH..','.......WI..','........I..'],
hair:[[-1,'....HH.HHH.','..HHHhhHHHH','.HHhhhHHHHH','HHHhHHHHHHH','HHHHHHHH.H.','HHHHHH.....','HHHH.......','HHH........','HHH........','.HH........','.HH........'],
[-4,'..T.TT.TT..','.TTTTTTTTT.','.TTtTTtTTT.','HHHHHHHHHH.','HHHhhhHHHH.','HHzzzzzzHH.','HHzzzzzzzS.','HzzzzzzSSS.','HzzzzzSSSS.','.zzz.......','.zz........','.zz........','..z........']]},
FRONT={face:[E,E,E,'..SSSSSSS..','..SSSSSSS..','.SSSSSSSSS.','sSSSSSSSSSs','sSSSSsSSSSs','.SSSSSSSSS.','.SSSmmmSSS.','..SSSSSSS..','...sssss...'],
shade:[E,E,E,E,E,'.GGGGGGGGG.','.GWGG.GWGG.','..GG...GG..'],eyes:[E,E,E,E,E,'..HH...HH..','..WI...IW..','...I...I...'],
hair:[[-2,'...H..HHH..','.HHhHHhhHHH','HHhhHHhHHhH','HHhHHhHHHhH','HHHhHHHHhHH','HHH..HH..HH','HH....H...H','H.........H','H.........H'],
[-4,'....T.T....','....TTT....','....TtT....','....HhH....','...zHhHz...','..zzHhHzz..','.zzzHhHzzz.','.zzSSHSSzz.','.zS.....Sz.','.z.......z.']]},
LOOKUP={face:[E,E,E,'..SSSSSSS..','.SSSSSSSSS.','sSSSSSSSSSs','sSSSsssSSSs','.SSSmmmSSS.','.SSSSSSSSS.','..SSSSSSS..','..sssssss..','...sssss...'],
shade:[E,E,E,'.GGGGGGGGG.','.GWGG.GWGG.','..GG...GG..'],eyes:[E,E,E,'..HH...HH..','..WI...IW..'],
hair:[[-1,'...H..HHH..','.HHhHHhhHH.','HHhHHhHHHhH','HHH.HHH..HH','H.........H','H.........H'],[-3,'....T.T....','....TTT....','....HhH....','..zzHhHzz..','.zzzHhHzzz.','.zzSSHSSzz.','.z.......z.']]};
SIDE.w={face:[E,E,E,'....SSSSS..','....SSSSSS.','...SSSSSSS.','..sSSSSSSS.','...SSSSSSSS','...SSSSSSS.','....SSSSqq.','.....SSSS..','.....ss....'],eyes:[E,E,E,E,E,'.......KKK.','.......WI..','.......WI..'],
hair:[[-1,'...HHHHHH..','..HHhhHHHH.','.HHhhhHHHHH','HHhhHHHHHHH','HHHHHHHHHH.','HHHHHH.....','HHHH.......','HHHH.......','HHHH.......','.HHH.......','.HHH.......'],[-1,'...HHHHHH..','..HHhhhHHH.','.HHhhHHHHHH','HHHHHHHHHHH','HHHHHHHHH..','HHHHH......','.HH........','.H.........']]};
FRONT.w={face:[E,E,E,'..SSSSSSS..','.SSSSSSSSS.','.SSSSSSSSS.','.SSSSSSSSS.','.SSSSsSSSS.','.SSSSSSSSS.','..SSqqqSS..','...SSSSS...','....sss....'],eyes:[E,E,E,E,E,'.KKK...KKK.','..WI...IW..','..WI...IW..'],
hair:[[-1,'...HHHHH...','..HHhhHHHH.','.HHhhHHHHHH','HHhhHHhHHHH','HHHH...HHHH','HH.......HH','HH.......HH','HH.......HH','HH.......HH','HH.......HH','HH.......HH'],[-1,'...HHHHH...','..HHhhHHHH.','.HHhhHHHHHH','HHhhHHhHHHH','HHH.....HHH','HH.......HH','H.........H']]};
LOOKUP.w={face:[E,E,E,'..SSSSSSS..','.SSSSSSSSS.','.SSSsssSSS.','.SSSSSSSSS.','..SSqqqSS..','..SSSSSSS..','...sssss...','....SSS....','....sss....'],eyes:[E,E,E,'.KKK...KKK.','..WI...IW..'],
hair:[[-1,'...HHHHH...','..HHhhHHHH.','.HHhHHHHHHH','HHHHHHHHHHH','HH.......HH','HH.......HH','HH.......HH','HH.......HH','HH.......HH','HH.......HH','HH.......HH'],[-1,'...HHHHH...','..HHhhHHHH.','.HHhHHHHHHH','HHHHHHHHHHH','HH.......HH','H.........H']]};
const flip=m=>m.map(q=>[...q].reverse().join(''));
function bare(o,A,x,y,rev){const M=body?A.w:A,f=m=>rev?flip(m):m,[dy,...h]=M.hair[body?(len==3?1:0):hair];o.map(f(M.face),x,y,HP).map(f(shade?M.eyes:A.shade),x,y,HP).map(f(h),x,y+dy,HP)}
const HELM=['DD...RRRRRRR....','.DDRRrrrrrRRRR..','..DDRrrRRRRRRRR.','...DDRRRRRKKKKKK','..DDRRRRLKKVVVWK','.DDRRRRLKKVVWVK.','..DRRRLLKVVVKK..','..DDRRLRKKKK....','...DRRRRRRRRRRR.','...DRRLLRRRKKRRR','....DRRLLRRRKRR.','....DDRRLLRRR...','.....DDDDDD.....'];
const HMAP={ang:HELM,
adv:['..........LLLLL..','.....RRRRRLLLLLLL','...RRrrrRRRDDDD..','..RRrrRRRRRRR....','.DRRRRRRKKKKKKK..','.DRRRLRKKVVVVWK..','.DRRLLRKVVVVWVK..','.DRRLRRKKVVVVKK..','.DDRRRRRKKKKKRR..','..DRRRRRRRRRRRRRR','..DDRRRLLRRRKRKRR','...DDRRRRRRRRRR..','....DDDDDDDDD....'],
open:['.................','.....RRRRRRR.....','...RRrrrrRRRRR...','..RRrrRRRRRRRRR..','..RRRRLLRRRRRRR..','.DRRRRLLRKKKKKKK.','.KKKKKKKKKVVVWVK.','.DRRRRLLRKVVWVVK.','.DRRRRRRSSKKKKSS.','.DDRRRRRSSSSSSSS.','..DDRRKSSSSSmm...','...DDKKSSSSSS....','.........ss......'],
party:['.....Y...........','....YLY..........','....LLPP.........','...PPRRRRRR......','...LLRrrrRRRR....','..RRrrRRRRRRRR...','.RRRRLLRRRKKKKK..','.DRRRLLRKKVVVWK..','.DRRRLLRKVVVWVK..','.DRRRRRRKKKKKKR..','.DDRRRPPRRRRRRR..','..DDRRRRRYYRRR...','....DDDDDDDD.....'],
neon:['.................','.....RRRRRRRR....','...RRrrrRRRRRRR..','..RRrrRRRRRRRRRR.','.RRRRRRRRKKKKKKK.','.RRRRRLKKKVVVVVK.','.RRRRLLKVVVVVWVK.','.DRRRRLKKKVVVVK..','.DRRRRRRKKKKKRRR.','.DDRRLLLLLLRRRRR.','..DDRRRRRRLLRKR..','...DDRRRRRRRRR...','....DDDDDDDD.....']};
let HEL;const helmet=(o,x,y,worn)=>o.map(HMAP[HEL.k],x,y,{K:'#101018',...(worn?{S:HP.S,s:HP.s,m:HP.m}:{S:'#14141c',s:'#14141c',m:'#14141c'}),...HEL.p});
function stream(o,x,y,s,t){const f=Math.floor(t/5)%2,n=[0,2,5,5][len],w=len==3?-1:0,y0=y+(helm?(len==3?2:6):9),Q=s.sp>4?[[-3,0,5,4],[-7,1-f,5,4],[-11,f,5,4],[-15,1-f,5,3],[-18,1+f,4,2]]:s.sp>2?[[-2,1,5,4],[-4,4,4,4],[-7,7-f,4,4],[-9,10+f,4,3],[-11,12-f,3,2]]:[[-1,1,5,4],[-2,4,5,4],[-3,8,4,4],[-3-f,12,4,4],[-3,16,3,3]];
for(let i=0;i<n;i++){const q=Q[i];o.px(x+q[0],y0+q[1],HP.H,q[2],q[3]+w)}for(let i=0;i<Math.min(n,4);i++)o.px(x+Q[i][0]+1,y0+Q[i][1]+1,HP.h,2,1)}
function head(o,x,y,s,t){if(body)stream(o,x,y,s,t);if(!helm){helmet(o,x-3,y-1,1);return}
if(!body&&!hair&&s.sp>2){const f=Math.floor(t/5)%2;o.px(x-2,y+2+f,HP.H,3,2).px(x-1,y+6-f,HP.H,2,2);if(s.sp>4)o.px(x-4,y+3-f,HP.H,2,1)}bare(o,SIDE,x,y)}

// garage sequence: lean, hands on hips (her), look round, stand, turn left and right, one lap of the bike, rest, sip or smoke
const LOOP=760;
function stage(t){const c=mod(t,LOOP),lerp=(a,b,x,y)=>x+(y-x)*(c-a)/(b-a),box=c<540;
if(c<45)return{m:'front',legs:'cross',arms:'fold',head:'front',X:28,box};
if(c<215)return{m:'front',legs:'cross',arms:body?'hips':'fold',head:c<95?'front':c<135?'left':c<175?'right':'up',X:28,box};
if(c<232)return{m:'front',legs:'stand',arms:body?'hips':'hang',head:'front',X:28,box};
if(c<275)return{m:'side',dir:-1,X:28,box};if(c<318)return{m:'side',dir:1,X:28,box};
if(c<390)return{m:'side',dir:1,walk:1,X:lerp(318,390,28,71),box};
if(c<402)return{m:'side',dir:-1,X:71,lift:-Math.round(lerp(390,402,0,3)),behind:1,box};
if(c<528)return{m:'side',dir:-1,walk:1,X:lerp(402,528,71,-7),lift:-3,behind:1,box};
if(c<540)return{m:'side',dir:1,X:-7,lift:Math.round(lerp(528,540,-3,0)),box};
if(c<598)return{m:'side',dir:1,walk:1,X:lerp(540,598,-7,28),carry:1};
if(c<612)return{m:'front',legs:'stand',arms:'rest',head:'front',X:28,carry:1};
if(c<645||c>=735)return{m:'front',legs:'cross',arms:'rest',head:'front',X:28,carry:1};
if(c<680)return{m:'front',legs:'cross',arms:'sip',head:'front',X:28,carry:1};
return{m:'front',legs:'cross',arms:'rest',head:c<715?'up':'front',X:28,carry:1,out:(c-680)/55}}
function hold(o,X,Y){if(J.f=='party'&&!smoke){o.px(X+1,Y+2,'#f0c060',4,3).px(X,Y,'#f8a0d0',6,2).px(X+1,Y-1,'#f8c8e4',4,1).px(X+2,Y-4,'#40a8f0',1,3).px(X+2,Y-6,'#f8d030',1,2)}else if(smoke==1)o.px(X,Y+2,'#f8f8f8',3,1).px(X+3,Y+2,'#f87820');else o.px(X,Y,'#f8f8f8',4,5).px(X+3,Y,'#b8c8e8',1,5).px(X+4,Y+1,'#f8f8f8',1,3).px(X,Y,'#784038',3,1)}
const FOG=['#f0f2f8','#c4cad8','#949cb4'];
function fume(put0,X,Y,t,cig){put0(o=>{const n=cig?15:4,H=cig?36:15;for(let i=0;i<n;i++){const u=mod(t*(cig?.32:.22)+i*H/n,H),f=u/H,z=cig?(f>.6?3:f>.22?2:1):1;if(f>.7&&i%2)continue;o.px(X+Math.round(Math.sin(u*.32+i*.6)*(.6+f*(cig?4:1.5))),Y-Math.round(u),FOG[Math.min(2,Math.floor(f*3))],z,cig&&f<.45?2:z)}},'')}
function puff(put0,X,Y,e,t){put0(o=>{for(let i=0;i<14;i++){const d=e*30-i*1.3;if(d<0||d>22)continue;const z=1+Math.floor(d/4.5);o.px(X+Math.round(d*.75+Math.sin(i*2.1)*d*.16),Y-Math.round(d*.4+Math.cos(i*1.7)*d*.22),FOG[Math.min(2,Math.floor(d/7))],z,z)}},'')}
const HF=[[2,11],[1,12],[1,12],[1,12],[1,12],[1,12],[1,12],[2,11],[3,10],[3,10],[3,10],[3,10],[2,11]];
function front(put0,s,t,A){const x=21,hx=x+1,hy=body?-48:-46,put=(f,...e)=>put0(q=>{q.dy=-2;f(q)},...e),F=J.f,T=B.tall,G=body;let legs;
if(A.legs=='cross'){
put0(o=>{o.line(x+10,-21,x+8,-9,5,P2);if(P.f=='swim'&&!G)o.px(x+7,-21,'#a02050',6,8);o.line(x+8,-9,x+5,0,4,T?B.d:P2);if(T)o.px(x+6,-9,B.e,5,2).px(x+4,-4,B.e,1,4);else o.px(x+3,-3,B.d,5,3);o.px(x+1,0,B.d,7,3).px(x+2,0,B.e,3,1).px(x+1,3,B.o,7,1)});
legs=o=>{o.line(x+4,-21,x+5,-13,5,P1).line(x+2,-20,x+3,-12,1,P2);o.line(x+6,-12,x+9,-9,5,P1).px(x+4,-14,P.h,3,2);
if(P.f=='swim'&&!G)o.px(x+2,-21,P.r,6,8).px(x+3,-20,'#f8a0c0',1,6);if(P.f=='slider')o.px(x+3,-14,P.r,5,4).px(x+4,-14,'#f89080',2,1);if(P.f=='pad')o.px(x+3,-15,P.r,6,5).px(x+4,-14,P.h,4,3);if(P.f=='stripe')o.line(x+2,-21,x+3,-12,1,P.r).line(x+4,-11,x+8,-7,1,P.r);
o.line(x+10,-7,x+14,-1,4,T?BO:P1);if(T)o.line(x+12,-8,x+16,-2,1,BH).px(x+8,-9,BH,6,2).px(x+11,-5,B.s,4,1).px(x+13,-5,BK,2,1);else o.line(x+8,-6,x+11,-3,1,P2).px(x+12,-4,BO,5,3).px(x+13,-4,B.s,3,1);
o.px(x+12,-1,BO,8,3).px(x+19,0,BO,3,2).px(x+15,-1,BH,3,1).px(x+12,2,B.o,10,1)}}
else legs=o=>{for(const[a,f]of[[x+1,x],[x+8,x+8]]){const m=f>x;o.px(a,-21,P1,5+(G?1:0),8).px(a+(G?0:0),-13,P1,5,T?4:10).px(m?a+4:a,-21,P2,1,T?12:18).px(a+2,-18,P.h,1,5);
if(P.f=='swim'&&!G)o.px(a,-21,P.r,5,8);if(P.f=='slider')o.px(a+1,-13,P.r,3,4);if(P.f=='pad')o.px(a,-14,P.r,5,5).px(a+1,-13,P.h,3,3);if(P.f=='stripe')o.px(m?a+4:a,-21,P.r,1,T?12:18);
if(T)o.px(a,-9,BO,5,8).px(a,-9,BH,5,2).px(a,-5,B.s,5,1).px(a+2,-5,BK,2,1);else o.px(a,-3,BO,5,3).px(a+1,-3,B.s,3,1);o.px(f,-1,BO,6,3).px(f+1,-1,BH,3,1).px(f,2,B.o,6,1)}o.px(x+(G?7:6),-21,P1,2,3)};
put0(o=>{legs(o);o.dy=-2;if(F=='hood')o.px(x-1,-39,J.b,16,5).px(x,-40,J.a,14,3).px(x,-40,J.h,14,1);
if(G){HF.forEach(([a,b],i)=>o.px(x+a,-36+i,J.a,b-a+1).px(x+a,-36+i,J.b).px(x+b,-36+i,J.b));[[1,12],[0,13],[0,13],[0,13],[1,12]].forEach(([a,b],i)=>o.px(x+a,-23+i,P1,b-a+1).px(x+a,-23+i,P2).px(x+b,-23+i,P2));
if(F=='moto')o.px(x+5,-36,J.t,4,4).px(x+6,-32,J.t,2,2).line(x+3,-36,x+5,-32,1,J.h).line(x+10,-36,x+8,-32,1,J.h).px(x+6,-30,J.z,1,6);if(F=='race')o.px(x+4,-36,J.t,6,2).px(x+2,-32,J.r,10,2).px(x+6,-29,J.b,1,6);if(F=='adv')o.px(x+4,-36,J.b,6,2).px(x+2,-33,J.r,10,1).px(x+6,-34,J.z,1,11);if(F=='cafe')o.px(x+3,-37,J.t,8,3).px(x+5,-34,J.t,3,5).px(x+4,-35,'#c8b48c',6,1).px(x+6,-28,J.z,1,5);if(F=='hood')o.px(x+3,-36,J.b,8,1).px(x+5,-35,J.z,1,4).px(x+8,-35,J.z,1,4);if(F=='party')o.px(x+5,-36,J.t,4,6).px(x+5,-35,'#e848a0',4,2).px(x+6,-35,'#a02870',2,2);
if(F=='swim')o.px(x+4,-36,J.r,1,3).px(x+9,-36,J.r,1,3).px(x+3,-33,J.r,2,1).px(x+9,-33,J.r,2,1).px(x+2,-32,J.r,4,3).px(x+8,-32,J.r,4,3).px(x+6,-30,J.r,2,1).px(x+1,-30,J.r,1,1).px(x+12,-30,J.r,1,1).px(x+3,-32,'#f8a0c0').px(x+9,-32,'#f8a0c0').px(x+6,-25,J.b,1,2);
else o.px(x+3,-33,J.h,2,1).px(x+9,-33,J.h,2,1);o.px(x+2,-29,J.b,4,1).px(x+8,-29,J.b,4,1);
if(P.f=='swim')o.px(x,-22,P.r,14,1).px(x+2,-21,P.r,10,1).px(x+3,-20,P.r,8,1).px(x+5,-19,P.r,4,1).px(x+4,-21,'#f8a0c0',2,1);else if(F!='race'&&F!='hood')o.px(x+1,-23,B.d,12,1).px(x+6,-23,BP[5],2,1)}
else{o.px(x,-35,J.a,14,10).px(x+1,-25,J.a,12,6).px(x+1,-36,J.a,12,1).px(x,-35,J.b,2,10).px(x+12,-35,J.b,2,10).px(x+1,-25,J.b,1,6).px(x+12,-25,J.b,1,6);
if(F=='moto'){o.px(x+5,-36,J.t,4,6).px(x+6,-30,J.t,2,2);o.line(x+3,-36,x+5,-31,2,J.h).line(x+11,-36,x+9,-31,2,J.h);o.px(x+7,-28,J.z,1,8)}
if(F=='race')o.px(x+4,-36,J.t,6,2).px(x+2,-33,J.r,10,2).px(x+7,-34,J.b,1,14).px(x+2,-24,J.r,2,4).px(x+10,-24,J.r,2,4);
if(F=='adv')o.px(x+4,-36,J.b,6,2).px(x+2,-32,J.r,10,1).px(x+3,-34,J.h,3,1).px(x+9,-34,J.h,3,1).px(x+7,-34,J.z,1,14).px(x+2,-23,J.b,4,3).px(x+9,-23,J.b,3,3).px(x+2,-23,J.h,4,1).px(x+9,-23,J.h,3,1);
if(F=='cafe')o.px(x+1,-35,J.h,2,1).px(x+11,-35,J.h,2,1).px(x+3,-37,J.t,8,3).px(x+5,-34,J.t,3,5).px(x+4,-35,'#c8b48c',6,1).px(x+7,-28,J.z,1,8);
if(F=='hood')o.px(x+3,-36,J.b,8,1).px(x+5,-35,J.z,1,4).px(x+8,-35,J.z,1,4).px(x+4,-23,J.b,6,3).px(x+4,-23,J.h,6,1);
if(F=='party')o.px(x+4,-36,J.t,6,6).px(x+5,-35,'#e848a0',4,2).px(x+6,-35,'#a02870',2,2).px(x+7,-28,J.z).px(x+7,-24,J.z);if(F=='swim')o.px(x+4,-36,J.b).px(x+3,-32,J.b,3,1).px(x+8,-32,J.b,3,1).px(x+7,-23,J.b,1,2);
if(F=='race')o.px(x+2,-20,P1,11,3).px(x+2,-20,J.r,11,1);else if(F=='hood')o.px(x+2,-19,P1,11,2).px(x+1,-20,J.b,12,1);else o.px(x+2,-19,P1,11,2).px(x+2,-20,B.d,11,1).px(x+6,-20,BP[5],2,1);if(P.f=='swim')o.px(x+2,-20,P.r,11,3)}
if(A.arms!='hips')for(const[X,h]of[[x-2,x-2],[x+13,x+15]]){o.px(X,-34,J.a,3,9).px(h,-34,J.h,1,6);if(F=='moto')o.px(X,-31,J.r,3,1).px(X,-29,J.r,3,1);if(F=='race')o.px(X,-33,J.r,3,3);if(F=='adv')o.px(X,-31,J.r,3,1);if(F=='hood')o.px(h,-34,J.z,1,7);if(A.arms=='hang')o.px(X,-25,J.a,3,4).px(X,-21,HP.S,3,3)}});
if(A.legs=='cross')put0(o=>o.px(x+7,G?-20:-19,P.f=='swim'&&!G?'#a02050':P2,6,1),'');
if(A.arms=='hips')put(o=>{for(const m of[0,1]){o.ax=m?x+6.5:null;o.line(x,-34,x-4,-29,3,J.a).line(x-4,-28,x,-23,3,J.a).line(x-1,-35,x-5,-30,1,J.h).line(x-4,-26,x-1,-23,1,J.b).px(x,-24,HP.S,3,2);if(F=='moto'||F=='race'||F=='adv')o.line(x-4,-31,x-1,-30,1,J.r);if(F=='hood')o.line(x-1,-34,x-5,-29,1,J.z)}o.ax=null});
put(o=>{const h=A.head,H=HP.H;if(G){o.px(hx+4,-38,HP.S,3,3);if(len==3)h=='left'?o.px(hx+9,hy+3,H,3,11):h=='right'?o.px(hx-2,hy+3,H,3,11):o.px(hx+10,hy+4,H,3,10).px(hx+11,hy+5,HP.h,1,7);else if(len){const n=len==2?(h=='front'||h=='up'?7:11):5;h=='right'?o.px(hx,hy+9,H,4,n).px(hx+1,hy+9,HP.h,1,n-3):h=='left'?o.px(hx+7,hy+9,H,4,n).px(hx+9,hy+9,HP.h,1,n-3):o.px(hx-1,hy+7,H,3,n+2).px(hx+9,hy+7,H,3,n+2).px(hx,hy+9,HP.h,1,n-2)}}
if(h=='left'||h=='right')bare(o,SIDE,hx+(h=='left'?0:1),hy,h=='left');else bare(o,h=='up'?LOOKUP:FRONT,hx,hy)});
if(A.arms=='fold'||A.arms=='rest'||A.arms=='sip')put(o=>{o.line(x+13,-28,x+2,-25,4,J.b).line(x+13,-30,x+3,-27,1,J.h);o.line(x-1,-28,x+11,-26,4,J.a).line(x,-30,x+11,-28,1,J.h).line(x,-26,x+10,-24,1,J.b).px(x-1,-27,HP.S,2,2);
if(A.arms=='sip'){o.line(x+14,-26,x+12,-33,3,J.a);o.px(x+13,-31,J.r,2,1).px(x+9,hy+10,HP.S,3,3);if(smoke==1)o.px(x+8,hy+9,'#f8f8f8',4,1).px(x+12,hy+9,Math.floor(t/5)%2?'#f8e070':'#f84818',1,1);else hold(o,x+6,hy+7)}
else{o.px(x+12,-29,HP.S,3,3);if(A.carry)hold(o,x+13+(smoke==1?1:0),-32)}});
if(A.carry){if(A.arms=='sip'){if(smoke==1)fume(put,x+12,hy+8,t,1)}else if(!(J.f=='party'&&!smoke))fume(put,x+(smoke==1?17:15),smoke==1?-31:-34,t,smoke==1);if(A.out!=null&&(smoke==1||A.out<.6))puff(put,x+8,hy+(A.head=='up'?6:9),smoke==1?A.out:A.out*.8,t)}}
const TOP=[[-2,1],[-3,2],[-3,3],[-3,5],[-3,6],[-3,7],[-3,7],[-3,7],[-3,6],[-3,4],[-3,2],[-3,1],[-3,1],[-3,1]],
LOW=[[-3,1],[-5,2],[-6,2],[-7,2],[-7,2],[-7,2],[-6,2],[-5,2],[-4,2],[-3,1],[-3,1]];
const TOPM=[[-3,2],[-4,3],[-4,4],[-4,5],[-4,5],[-4,5],[-4,5],[-4,4],[-4,4],[-4,4],[-4,3],[-4,3],[-4,3],[-4,3]],LOWM=[[-4,3],[-5,3],[-5,3],[-5,3],[-5,3],[-4,3],[-4,2],[-4,2]];
function side(put0,s,t,A){const G=body,c=29,F=J.f,T=B.tall,hx=c-6,hy=G?-49:-47,w=A.walk?Math.sin(t*.22):0,bob=A.walk&&Math.abs(w)<.45?-1:0,base=put0;put0=(f,...e)=>base(q=>{q.ax=A.dir<0?c-1:null;f(q)},...e);const put=(f,...e)=>put0(q=>{q.dy=-2+bob;f(q)},...e),up=A.thumb?0:0;
const leg=(o,q,near)=>{const X=A.walk?q*6:near?0:4,li=A.walk&&(near?Math.cos(t*.22)>0:Math.cos(t*.22)<0)?Math.round(2*(1-Math.abs(q))):0,a=near?P1:P2,k=c-1+X*.55+(li?1.5:0),bt=near?BO:B.d,W=G?4:5;
o.line(c-1,-17+bob,k,-9-li*.5,W,a).line(k,-8-li*.5,c-2+X,-2-li,W-1,T?bt:a);if(near)o.line(c-2,-16+bob,k-1,-10,1,P.h);if(T)o.px(k-2,-9-li*.5,near?BH:B.e,W,2);if(P.f=='slider'||P.f=='pad')o.px(k,-12-li*.5,near?P.r:P2,3,3);if(P.f=='stripe'&&near)o.line(c-1,-20,k,-9,1,P.r).line(k,-8,c-2+X,-4-li,1,P.r);if(P.f=='swim'&&!G)o.line(c-1,-17+bob,(c-1+k)/2,-13,W,near?P.r:'#a02050');
if(T&&near)o.px(c-3+X,-5-li,B.s,4,1);o.px(c-4+X,-1-li,bt,6,3).px(c+1+X,1-li,bt,3,1).px(c-4+X,2-li,B.o,8,1);if(near)o.px(c-1+X,-1-li,BH,2,1)};
put0(o=>leg(o,-w,0));
const swing=A.walk?w:0;
if(!A.carry&&!(G&&!A.walk))put(o=>o.line(c-1,-33,c-1+swing*5,-24,3,J.b).px(c-2+swing*5,-22,HP.s,3,2));
if(A.carry)put(o=>{o.line(c+3,-29,c+8,-30,3,J.b).px(c+8,-32,HP.S,3,3)});
put0(o=>{leg(o,w,1);o.dy=-2+bob;const L=G?LOW:LOWM,U=G?TOP:TOPM;L.forEach(([a,b],i)=>o.px(c+a,-22+i,P1,b-a+1).px(c+b,-22+i,P2));if(G)o.px(c-6,-16,P2,2,1).px(c-5,-15,P2,2,1).px(c-4,-14,P2,2,1).px(c-5,-20,P.h,3,1).px(c-6,-19,P.h,1,2);
if(P.f=='swim')(G?[[-5,2],[-6,2],[-7,2],[-7,0],[-7,-2],[-6,-3]]:LOWM).forEach(([a,b],i)=>o.px(c+a,-22+(G?1:0)+i,P.r,b-a+1));if(P.f=='pad')o.px(c-4,-19,P.b,4,3).px(c-4,-19,P.h,4,1);if(P.f=='stripe')o.px(c-1,-22,P.r,1,6);
U.forEach(([a,b],i)=>o.px(c+a,-36+i,J.a,b-a+1).px(c+a,-36+i,J.b));if(G)o.px(c+3,-33,J.h,2,1).px(c+5,-32,J.h,2,1).px(c+7,-31,J.h,1,2).px(c+3,-28,J.b,4,1).px(c+2,-27,J.b,3,1);else o.px(c+2,-34,J.h,2,1).px(c+3,-25,J.b,1,3);
const e=G?10:8;if(F=='race')o.px(c-2,-31,J.r,e,2);if(F=='adv')o.px(c-2,-32,J.r,e-1,1);if(F=='swim'&&G)o.px(c-3,-30,J.r,5,1).px(c+1,-34,J.r,1,2).px(c+2,-33,J.r,2,1).px(c+2,-32,J.r,5,1).px(c+1,-31,J.r,7,2).px(c+2,-29,J.r,6,1).px(c+3,-28,J.r,4,1).px(c+4,-32,'#f8a0c0',2,1);if(F=='party')o.px(c+1,-35,J.t,2,3).px(c+1,-35,'#e848a0',3,2);if(F=='moto'&&!G)o.px(c+3,-33,J.z,1,10);
if(F=='hood')o.px(c-7,-37,J.a,6,5).px(c-7,-37,J.h,4,1).px(c-6,-33,J.b,4,1);
if(F!='swim')o.px(c-(G?3:4),-23,F=='hood'?J.b:F=='race'?J.r:B.d,G?5:8,1);if(F!='hood'&&F!='race'&&F!='swim')o.px(c+(G?0:2),-23,BP[5],2,1);
o.px(hx+4,-39,HP.S,3,4).px(hx+4,-39,HP.s,1,4);if(F=='cafe')o.px(c-3,-37,J.t,6,2).px(c+2,-35,J.t,2,4).px(c-2,-36,'#c8b48c',4,1);else if(F!='swim')o.px(c-3,-36,J.b,5,1)});
put(o=>{const H=HP.H,h=HP.h,f=A.walk?Math.round(Math.sin(t*.22)):0;if(G){if(len==3)o.px(hx-2,hy+2,H,3,3).px(hx-4+f,hy+3,H,3,9).px(hx-3+f,hy+11,H,2,4).px(hx-3+f,hy+4,h,1,7);else if(len){const n=len==2?11:4;for(let j=0;j<n;j++)o.px(hx+(j>4?f:0),hy+9+j,H,j>n-3?2:3);o.px(hx+1,hy+9,h,1,n-3)}}bare(o,SIDE,hx,hy)});
const stripe=o=>{if(F=='moto'||F=='race')o.px(c-3,-31,J.r,3,F=='race'?2:1);if(F=='adv')o.px(c-3,-31,J.r,3,1)};
if(G&&!A.walk)put(o=>{o.line(c-1,-33,c-4,-28,3,J.a).line(c-4,-28,c-2,-24,3,J.a).line(c-2,-34,c-5,-29,1,J.h).line(c-5,-27,c-3,-24,1,J.b).px(c-2,-24,HP.S,3,2);stripe(o);if(F=='hood')o.line(c-1,-33,c-4,-28,1,J.z)});
else put(o=>{const e=c-1-swing*5;o.line(c-1,-33,c-1-swing*2,-28,3,J.a).line(c-1-swing*2,-28,e,-24,3,J.a).line(c-2,-34,c-2-swing*2,-29,1,J.h).px(e-1,-22,HP.S,3,3);stripe(o);if(F=='hood')o.line(c-1,-33,e,-24,1,J.z)});
if(A.carry){put(o=>hold(o,c+9,-35));if(!smoke&&J.f!='party')fume(put,c+11,-37,t,0)}}
function rider(o,s,t){const b=s.sp&&Math.floor(t/10)%2,F=J.f,T=B.tall,fl=Math.floor(t/5)%2;
const v=[[31,-42,34,-52],[27,-46,26,-57],[24,-46,21,-57]][s.pose],X=v[0],Y=v[1]+b;
o.line(26,-29,37,-26,4,P2);
if(F=='race')o.px(X-8,Y,J.r,4,6).px(X-7,Y-1,J.r,3,1).px(X-8,Y+4,J.b,4,2);
if(F=='hood')o.px(X-8,Y-3,J.a,6,6).px(X-8,Y-3,J.h,4,1).px(X-6,Y+1,J.b,4,2);
if(F=='cafe'){if(s.sp>2)o.px(X-9,Y-3+fl,J.t,6,2).px(X-14,Y-2-fl,J.t,6,2).px(X-17,Y-3+fl,'#c8b48c',3,2);else o.px(X-6,Y-1,J.t,2,8).px(X-6,Y+6,'#c8b48c',2,1)}
const hx=18,hy=-29;for(let y=Y-1;y<=hy;y++){const f=(y-Y+1)/(hy-Y+1),l=Math.round((X-5)+(hx-X+5)*Math.pow(f,s.pose?1:.75)),w=9-Math.round(f)+(s.pose==0&&f>.3?2:0)+(body?Math.round(4*Math.exp(-(((f-.42)/.17)**2))-4*Math.exp(-(((f-.8)/.15)**2))-(f<.2?1:0)):0);o.px(l,y,J.a,w).px(l,y,J.b,1);if(f<.75)o.px(l+1,y,J.h);
if(F=='swim'&&body){if(f>.26&&f<.62)o.px(l+w-6,y,J.r,6);if(f>.4&&f<.48)o.px(l,y,J.r,w)}if(F=='race'&&f>.4&&f<.75)o.px(l+1,y,J.r,w-1);if(F=='adv'){if(f>.34&&f<.46)o.px(l+1,y,J.r,w-1);if(f>.62&&f<.85)o.px(l+4,y,J.b,4)}
if(f>.9)o.px(l+1,y,F=='hood'?J.b:J.z,w-1);else if(f>.12&&F!='hood')o.px(l+w-2,y,J.z)}
if(body)[[17,6],[15,8],[14,9],[14,9],[14,9],[15,8],[16,7]].forEach(([a,w],i)=>o.px(a,-33+i,P1,w).px(a,-33+i,i>4?P2:P1,3)),o.px(16,-32,P.h,3,1).px(15,-31,P.h,1,2);if(P.f=='swim')o.px(15,-32,P.r,8,1).px(14,-31,P.r,9,1).px(14,-30,P.r,7,1).px(14,-29,P.r,5,1).px(15,-28,P.r,3,1).px(16,-31,'#f8a0c0',3,1);
o.px(18,-30,body?P1:P2,10,1);
o.line(23,-28,35,-27,5,P1).line(35,-26,32,-20,4,P1);o.line(22,-26,31,-25,1,P2).line(33,-23,31,-19,1,P2).px(34,-29,P.h,3,1);
if(P.f=='swim'&&!body)o.line(20,-28,29,-27,5,P.r).px(20,-29,'#f8a0c0',6,1);if(!T)o.line(33,-22,28,-14,4,P1).line(31,-22,26,-15,1,P2);
if(P.f=='slider')o.px(33,-29,P.r,5,4).px(34,-29,'#f89080',3,1);if(P.f=='pad')o.px(32,-29,P.r,6,6).px(33,-28,P.h,4,4).px(25,-29,P.b,4,3).px(25,-29,P.h,4,1);if(P.f=='stripe')o.line(22,-28,34,-27,1,P.r).line(34,-26,28,-14,1,P.r);
if(T)o.line(33,-22,28,-14,5,BO).line(34,-22,30,-15,1,BH).px(30,-24,BH,6,2).px(30,-20,B.s,5,1).px(32,-20,BK,2,1).px(27,-16,B.s,5,1).px(29,-16,BK,2,1);else o.px(25,-15,BO,6,2).px(26,-15,B.s,4,1);
o.px(25,-14,BO,6,3).px(25,-12,BO,9,2).px(25,-10,BO,11,1).px(30,-12,BH,3,1).px(25,-9,B.o,T?3:11,1).px(29,-9,B.o,7,1);
if(F=='swim');else if(F=='party')o.px(X-2,Y-3,J.t,6,3).px(X+2,Y-3,'#e848a0',3,3);else if(F=='cafe')o.px(X-4,Y-4,J.t,8,4).px(X-3,Y-2,'#c8b48c',6,1);else o.px(X-3,Y-3,J.b,7,3).px(X,Y-3,J.h,3,1);if(body)o.px(v[2]+3,v[3]+8+b,HP.S,4,5).px(v[2]+3,v[3]+8+b,HP.s,1,5);head(o,v[2],v[3]+b-(body?2:0),s,t);
const ex=[37,35,33][s.pose],ey=[-35,-39,-40][s.pose];
o.line(X,Y+3,ex,ey,5,J.a).line(ex,ey,43,-38,3,J.a);o.line(X-1,Y+6,ex-1,ey+3,1,J.b).line(X+1,Y,ex+1,ey-3,1,J.h);
const mx=Math.round(X+(ex-X)*.45),my=Math.round(Y+3+(ey-Y-3)*.45);if(F=='moto'||F=='race')o.line(mx+1,my-2,mx-1,my+2,F=='race'?2:1,J.r).line(mx+3,my-1,mx+1,my+3,1,J.r);if(F=='adv')o.line(mx+2,my-2,mx,my+2,1,J.r);if(F=='hood')o.line(X+1,Y+3,ex,ey,1,J.z).line(ex,ey,41,-38,1,J.z);
o.px(ex-1,ey-1,J.h,3,1);o.px(42,-41,BP[1],5,5).px(43,-41,BP[3],3,1).px(41,-38,J.r,1,2)}
// avatar portrait: the garage figure without the bike, helmet beside the boots
function avatar(c,q){wear(q);const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);const keep=smoke;smoke=2;const put=(f,e=K0)=>{const g=sprite();f(g);x.drawImage(g.done(e),-(OX+17),-(OY-54))};body?side(put,S[3],20,{dir:1}):front(put,S[3],20,{legs:'cross',arms:'fold',head:'front'});smoke=keep;put(g=>helmet(g,46,-10));wear(sel)}
const stGlobal=()=>st<2?st:st===3?(outside==='rain'?2:outside==='snow'?3:-1):-1;
const FX=[[petals,.5],[leaves,.5],[rain,.35],[snow,.5]];
function fx(x,W,H,gy,t){const k=stGlobal();if(k<0)return;const f=createFrame(W,H),e=createFx(FX[k][0],{x:W>>1,y:gy+3,light:0});e.update(t/30);if(k==2)e.draw(f,'back');const cut=f.color.slice();if(k>1)f.color.fill(0);if(k!=3)e.draw(f,'front');
const im=new ImageData(W,H);composite(f,im.data,null);const d=im.data;for(let i=0;i<d.length;i+=4){d[i+3]=d[i+3]>150?255:0;for(let q=0;q<3;q++)d[i+q]=Math.min(248,Math.round(d[i+q]/62)*62)}
const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').putImageData(im,0,0);x.drawImage(c,0,0);
const R=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)};
if(k==2)for(let i=0;i<W/3.5;i++){const v=2.4+R(i,1)*1.8,f=(t*v+R(i,2)*999)/(gy+6),n=Math.floor(f),y=Math.round((f-n)*(gy+6))-3,X=Math.round(R(i,n+3)*(W+20)-y*.25);x.fillStyle=R(i,5)<.4?'#c8e0f8':'#88a8d0';x.fillRect(X,y,1,2+Math.round(R(i,6)*2));if(y>gy-3)x.fillRect(X-1,gy+1,3,1)}
if(k==3)for(let i=0;i<W/2.6;i++){const z=R(i,1),v=.18+z*.5+R(i,2)*.12,f=(t*v+R(i,3)*999)/(gy+8),n=Math.floor(f),y=Math.round((f-n)*(gy+8))-3,X=Math.round(R(i,n+7)*(W+16)-8+Math.sin(t*(.02+R(i,4)*.04)+i)*(1+R(i,8)*4));const q=z>.86?2:1;x.fillStyle=z<.35?'#7888b8':z<.7?'#b8c8e8':'#f8f8f8';x.fillRect(X,y,q,q)}}
function scene(id,t,o){const c=document.getElementById(id),x=c.getContext('2d'),s=pick(),W=c.width,H=c.height,gy=o.gy,z=s.sp*.6,hz=gy-5;
const white=st==3&&outside=='snow';const px=(a,b,f,w=1,h=1)=>{x.fillStyle=f;x.fillRect(Math.round(a),Math.round(b),w,h)};
px(0,0,s.sky[0],W,H);const m=Math.round(hz*.55);px(0,m,s.sky[1],W,H);px(0,m-3,s.sky[1],W,1);
if(st<3&&night){for(let j=-6;j<=6;j++){const w=Math.round(Math.sqrt(36-j*j));px(o.sx-w,13+j,'#f0f0d0',w*2,1)}px(o.sx-3,10,'#d0d0b0',2,2);px(o.sx+1,15,'#d0d0b0',2,1)}else if(st<2){const f=['#f8f8b8','#fcfcd8'][st],X=o.sx,y=st?hz-19:13,R=st?[[4,14],[8,18],[12,20]]:[[2,8],[4,12]];const r=st?10:6;for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));px(X-w,y+j,f,w*2,1)}}
if(st==3?outside!='rain':night)[[20,30],[60,8],[92,20],[78,34],[40,42]].forEach((q,i)=>{if((Math.floor(t/20)+i)%3)px(q[0],q[1],'#f8f8b8')});
const cl=s.cl;
for(let i=0;i<3;i++){const X=mod(i*71+64-t*(.08+z*.02),W+40)-30,Y=6+i*9;px(X+5,Y,cl[0],10,2);px(X+2,Y+2,cl[0],18,2);px(X,Y+4,cl[0],22,2);px(X+3,Y+6,cl[1],16,1)}
const u=n=>Math.floor(n/2)*2;
for(let a=0;a<W;a+=2){const p=a+u(t*z*.08),q=a+u(t*z*.2);const h1=u(15+5*Math.sin(p*.05)+3*Math.sin(p*.12)),h2=u(8+3*Math.sin(q*.08)+2*Math.sin(q*.19));px(a,hz-h1,s.hill[0],2,h1);px(a,hz-h2,s.hill[1],2,h2)}
for(let i=0;i<6;i++){const X=u(mod(i*37+i%2*11-t*z*.35,W+20))-10;[[0,2,2],[-2,2,6],[-1,2,4],[-3,3,8]].reduce((y,q)=>{px(X+q[0],y,s.tree,q[2],q[1]);return y+q[1]},hz-11);px(X,hz-2,s.tree,2,2);if(white)px(X-1,hz-10,'#f8f8f8',3,1)}
px(0,hz,s.gr[0],W,2);px(0,hz+2,s.gr[1],W,3);for(let i=0;i<W/8+2;i++)px(mod(i*8-t*z,W+8)-8,hz+2,s.gr[0],4,1);
px(0,gy,s.rd[0],W,H);px(0,gy+5,s.rd[1],W,H);px(0,gy,white?'#d0dcf0':'#d0d6e0',W,1);
for(let i=0;i<W/28+2;i++)px(mod(i*28-t*z,W+28)-28,gy+8,white?'#d0dcf0':'#f8d870',14,1);
if(st==3&&outside=='rain')for(let i=0;i<6;i++)px((i*31+7)%W,gy+3+i%2*3,'#7090b8',9,1);
if(st==3)fx(x,W,H,gy,t);if(st<3&&night){x.fillStyle='#f8f0a030';x.beginPath();x.moveTo(o.bx+63,gy-28);x.lineTo(W,gy-34);x.lineTo(W,gy+4);x.fill()}
if(st==3){const a=o.bx-24,w=100;px(a,gy-56,'#40201c',w,57);px(a+2,gy-54,'#884030',w-4,55);for(let j=0;j<9;j++){px(a+2,gy-49+j*6,'#582820',w-4,1);for(let i=0;i<9;i++)px(a+4+i*11+j%2*5,gy-48+j*6,'#582820',1,5)}
px(a+2,gy-54,'#7c8498',w-4,5);px(a+2,gy-52,'#505868',w-4,1);px(a+74,gy-49,'#303544',11,2);px(a+75,gy-47,'#f8f8b8',9,1);px(a+2,gy,'#8c8c98',w-4,H);px(a+2,gy+4,'#747480',w-4,H);px(a-3,gy-59,white?'#f8f8f8':'#505868',w+6,3);px(a-3,gy-56,white?'#b8c8e8':'#383e50',w+6,1);
if(!o.nog){px(a+3,gy-20,'#04040c',20,21);px(a+4,gy-19,'#e83830',18,19);for(let i=0;i<4;i++){px(a+4,gy-15+i*5,'#a01828',18,1);px(a+10,gy-18+i*5,'#d0d6e0',6,1)}px(a+4,gy-19,'#f87858',18,1)}}
for(let i=0;i<66;i++)px(o.bx+2+i,gy+1+(i>6&&i<60?1:0),st==3?'#5c5c68':'#30303c');
if(st==0)for(let i=0;i<7;i++){const X=mod(i*53-t*7,W+50)-40;if(X<o.bx-8)px(X,12+i*7,'#fcfcfc',14+i%3*6,1)}
const edge=st==3?'#04040c':K0,A=s.pose==3&&stage(t);let sx=0,sy=0;const put=(f,e=edge)=>{const q=sprite();f(q);x.drawImage(q.done(e),o.bx-OX+sx,gy-OY+1+sy)},act=()=>{sx=Math.round(A.X)-28;sy=A.lift||0;const cold=J.f=='swim'&&A.m=='front'?(f,e)=>put(q=>{q.dx=Math.floor(t/2.5)%2;f(q)},e):put;(A.m=='side'?side:front)(cold,s,t,A);sx=sy=0};if(A&&A.behind)act();put(q=>bike(q,s,t));if(s.pose==3){put(mirror);put(q=>helmet(q,1,-47));if(A.box&&!smoke&&!o.nog){put(q=>hold(q,-14,-25));if(J.f!='party')fume(put,-12,-27,t,0)}if(!A.behind)act()}else{put(q=>rider(q,s,t));put(mirror)}
if(st==0)for(let i=0;i<5;i++){const u2=mod(i*8+u(t*1.4),36),r=u2<12?4:u2<24?3:2;px(o.bx-u2,gy-r-(i%2)*2,i%2?'#fcfcfc':'#d8c8a0',r,r)}
if(st<2)fx(x,W,H,gy,t);if(st==2)for(let i=0;i<4;i++){const q=mod(i*7+u(t*.6),26);px(o.bx+1-q,gy-13-Math.round(q*.35),q<14?'#f8f8f8':'#dce4ec',q<9?1:2,q<9?1:2)}
if(label)for(const q of label(o))px(q[0],q[1],q[4],q[2],q[3])}
// ---- Page. window.__D holds the live data and saved rider, written into the page before it is shown.
const $=i=>document.getElementById(i),D=window.__D||{},R=D.result,unit=D.unit||'C',deg=c=>c==null?'?':show(c,unit)+'°'+unit;
const SCENE={prime:0,good:1,easy:2,hold:3,park:3},SAMPLE=[['Prime','prime',18],['Good','good',12],['Easy','easy',8],['Rain','hold',9,'rain'],['Snow','park',1,'snow'],['Night','prime',17,'dry',1]];
let egg=D.rider&&D.rider.egg?1:0,sel={...SKINS[0][0]},view=-1,tk=0;
const count=k=>EGG.includes(k)&&!egg?5:PART[k].length;
function load(v){if(!v)return;helm=v.helm?1:0;smoke=v.smoke?1:0;egg=v.egg?1:0;for(const k in sel)if(k==='body')sel.body=v.sel&&v.sel.body?1:0;else if(v.sel&&Number.isInteger(v.sel[k])&&v.sel[k]>=0&&v.sel[k]<PART[k].length)sel[k]=v.sel[k]}
load(D.rider);if(D.bike&&Array.isArray(D.bike.rows))ownBike=D.bike;wear(sel);
const saved=()=>({sel,helm,smoke,egg});
function use(){const v=view<0?(R?[0,R.verdict,R.feels,R.outside,R.night]:null):SAMPLE[view];if(!v){st=3;outside='dry';night=false;label=()=>textRects('NO DATA',7,6,1);return}
st=SCENE[v[1]];outside=v[3]||'dry';night=!!v[4];const t=(v[2]==null?'':show(v[2],unit))+'°'+(unit==='F'?'F':'C');label=()=>[...textRects(NAME[v[1]],7,6,1),...textRects(t,7,17,2),...textRects('FEELS',7,35,1)]}
const draw=()=>scene('o',tk,{gy:72,bx:st===3?104:106,sx:90});
function live(){const c=$('of'),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);
if(!R){$('oh').innerHTML='';$('rows').innerHTML='';$('say').textContent=D.error||'No weather yet. Close this and try again.';return}
for(const[a,b,w,h,k,o]of stripRects(R.slots,c.width)){x.globalAlpha=o;x.fillStyle=k;x.fillRect(a,b,w,h)}x.globalAlpha=1;
c.setAttribute('aria-label',R.slots.map(s=>clock(s.t,D.h24)+' '+(s.why||['','easy','good','great'][s.score])).join(', '));
$('oh').innerHTML=R.slots.map((s,i)=>`<div style="color:${s.go?'#fff':'#a9b3c2'}">${i?clock(s.t,D.h24):'Now'}<br>${s.feels==null?'?':show(s.feels,unit)+'°'}<br><span style="color:${RATE[s.score]}">${s.go?['','Easy','Good','Great'][s.score]:'No'}</span></div>`).join('');
const[w,m]=lines(R,D.h24);$('say').textContent=[w,m].filter(Boolean).join('. ');
const s=R.slots[0],k=s.air==null?null:chill(s.air);
$('rows').innerHTML=[['Air temperature',deg(s.air)],k==null?null:['Wind chill at 100 km/h',deg(k)],['Gusts',s.gust==null?'?':s.gust+' km/h'],['Road',s.why==='Wet road'||s.rain?'Wet':s.snow||s.why==='Snow on the ground'?'Snow':s.why==='Ice risk'?'Ice risk':'Looks dry'],['Updated',D.age||'just now']].filter(Boolean).map(q=>`<div class="row"><span>${q[0]}</span>${q[1]}</div>`).join('')}
function btns(id,list,on){$(id).innerHTML=list.map((n,i)=>`<button data-i="${i}" aria-pressed="${i===on}">${n}</button>`).join('')}
let shown=-1;function ui(){use();wear(sel);if(shown!==sel.body){shown=sel.body;[...$('skins').querySelectorAll('canvas')].forEach((c,i)=>avatar(c,SKINS[shown][i]))}avatar($('av'),sel);
$('r-hair').hidden=!!sel.body;$('r-length').hidden=!sel.body;btns('bd',['Him','Her'],sel.body);btns('rd',['Ride with helmet','Ride without'],helm);btns('sm',['Coffee','Cigarette'],smoke);btns('ctl',['Live',...SAMPLE.map(q=>q[0])],view+1);
[...$('skins').children].forEach(b=>{const n=b.dataset.i;if(n!=='r'){b.hidden=n>4&&!egg;b.setAttribute('aria-pressed',Object.keys(sel).every(k=>sel[k]===SKINS[sel.body][n][k]))}});
ROWS.forEach(([k])=>$('n-'+k).textContent=PART[k][sel[k]].n);draw()}
const ROWS=[['helmet','Helmet'],['jacket','Jacket'],['pants','Pants'],['boots','Boots'],['hair','Hair'],['length','Hair length'],['color','Hair color'],['eyes','Eye color'],['glasses','Glasses'],['skin','Skin tone']];
$('skins').innerHTML=NAMES.map((k,i)=>`<button data-i="${i}"><canvas width="50" height="60" aria-hidden="true"></canvas>${k}</button>`).join('')+'<button data-i="r" aria-label="Shuffle the outfit"><span class="q" aria-hidden="true">?</span>Shuffle</button>';
$('mix').innerHTML=ROWS.map(([k,n])=>`<div class="mx" id="r-${k}"><button data-k="${k}" data-d="-1" aria-label="Previous ${n.toLowerCase()}">‹</button><div><small>${n}</small><b id="n-${k}" aria-live="polite"></b></div><button data-k="${k}" data-d="1" aria-label="Next ${n.toLowerCase()}">›</button></div>`).join('');
const dirty=()=>{$('tmsg').textContent='Tap Save to put this rider on your widget.'};
let taps=0;$('pv').onclick=()=>{if(egg)return;if(++taps>4){egg=1;sel={...SKINS[sel.body][6]};$('secret').textContent='Secret outfits unlocked';dirty();ui()}else if(taps>2)$('secret').textContent=(5-taps)+' more...'};
$('skins').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i==='r'){for(const k in sel)if(k!=='body')sel[k]=Math.floor(Math.random()*count(k))}else sel={...SKINS[sel.body][b.dataset.i]};dirty();ui()};
$('mix').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;sel[k]=mod(sel[k]+ +b.dataset.d,count(k));if(k==='eyes')sel.glasses=2;dirty();ui()};
for(const[id,f]of[['ctl',i=>{view=i-1;tk=0}],['rd',i=>{helm=i;dirty()}],['bd',i=>{const n=SKINS[sel.body].findIndex(q=>Object.keys(q).every(k=>q[k]===sel[k]));sel=n<0?{...sel,body:i}:{...SKINS[i][n]};dirty()}],['sm',i=>{smoke=i;dirty()}]])$(id).onclick=e=>{const b=e.target.closest('button');if(b){const i=+b.dataset.i;f(i);ui();$(id).children[i].focus()}};
$('pp').onclick=()=>{play=!play;$('pp').textContent=play?'Pause':'Play'};$('pp').textContent=play?'Pause':'Play';
// Still scenes for the widget: no text, one per verdict and sky
const STILL={prime:[0],good:[1],easy:[2],primeN:[0,1],goodN:[1,1],easyN:[2,1],snow:[3,0,'snow'],rain:[3,0,'rain'],dry:[3,0,'dry']};
function png(id,k){const c=$(id),d=document.createElement('canvas');d.width=c.width*k;d.height=c.height*k;const x=d.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(c,0,0,d.width,d.height);return d.toDataURL('image/png').split(',')[1]}
function stills(){const out={},l=label;label=null;for(const k in STILL){[st,night,outside]=[STILL[k][0],!!STILL[k][1],STILL[k][2]||'dry'];const g=st===3,t=g?625:40;scene('m',t,{gy:g?59:61,bx:g?86:88,sx:72});scene('s',t,{gy:80,bx:g?7:10,sx:74,nog:1});out['medium-'+k]=png('m',4);out['small-'+k]=png('s',6)}label=l;use();return JSON.stringify(out)}
// A friend's bike photo becomes a 70-pixel, 9-color sprite in the same style
function bikeFrom(b64,left,cb){const im=new Image();im.onerror=()=>cb('null');im.onload=()=>{const m=Math.min(1,480/Math.max(im.width,im.height)),W=Math.max(1,Math.round(im.width*m)),H=Math.max(1,Math.round(im.height*m)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});if(left){x.translate(W,0);x.scale(-1,1)}x.drawImage(im,0,0,W,H);const a=x.getImageData(0,0,W,H).data;let clear=0;for(let i=3;i<a.length;i+=4)if(a[i]<100)clear++;
if(clear<W*H*.03){const seen=new Uint8Array(W*H),q=[],add=(i,r,g,b)=>{if(seen[i])return;const o=i*4;if(Math.abs(a[o]-r)+Math.abs(a[o+1]-g)+Math.abs(a[o+2]-b)>30)return;seen[i]=1;q.push(i)};for(let X=0;X<W;X++)for(const i of[X,(H-1)*W+X])add(i,a[i*4],a[i*4+1],a[i*4+2]);for(let Y=0;Y<H;Y++)for(const i of[Y*W,Y*W+W-1])add(i,a[i*4],a[i*4+1],a[i*4+2]);while(q.length){const i=q.pop(),o=i*4,X=i%W;a[o+3]=0;const r=a[o],g=a[o+1],b=a[o+2];if(X)add(i-1,r,g,b);if(X<W-1)add(i+1,r,g,b);if(i>=W)add(i-W,r,g,b);if(i<W*(H-1))add(i+W,r,g,b)}}
let x0=W,y0=H,x1=-1,y1=-1;for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++)if(a[(Y*W+X)*4+3]>110){x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}const bw=x1-x0+1,bh=y1-y0+1;if(bw<40||bh<20||bw*bh>W*H*.995&&clear<W*H*.03)return cb('null');
const k=Math.min(70/bw,46/bh),w=Math.round(bw*k),h=Math.round(bh*k),px=[];for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++){const o=(Y*W+X)*4;if(a[o+3]>110)px.push([a[o],a[o+1],a[o+2]])}
const far=(p,c)=>(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2,step=Math.max(1,Math.floor(px.length/4000)),S2=px.filter((_,i)=>i%step===0);let cs=[S2[0]];while(cs.length<9){let best=S2[0],bd=-1;for(const p of S2){const d=Math.min(...cs.map(c=>far(p,c)));if(d>bd){bd=d;best=p}}cs.push(best)}
const near=p=>{let b=0,d=1e9;cs.forEach((c,i)=>{const q=far(p,c);if(q<d){d=q;b=i}});return b};for(let n=0;n<8;n++){const sum=cs.map(()=>[0,0,0,0]);for(const p of S2){const s=sum[near(p)];s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];s[3]++}cs=cs.map((c,i)=>sum[i][3]?[0,1,2].map(j=>sum[i][j]/sum[i][3]):c)}
const g=[];for(let j=0;j<h;j++){g.push([]);for(let i=0;i<w;i++){const n=Array(10).fill(0);for(let Y=Math.floor(y0+j/k);Y<Math.max(Math.floor(y0+j/k)+1,y0+(j+1)/k)&&Y<=y1;Y++)for(let X=Math.floor(x0+i/k);X<Math.max(Math.floor(x0+i/k)+1,x0+(i+1)/k)&&X<=x1;X++){const o=(Y*W+X)*4;n[a[o+3]>110?near([a[o],a[o+1],a[o+2]])+1:0]++}g[j].push(n.indexOf(Math.max(...n)))}}
const pad=Math.floor((70-w)/2),rows=g.map((r,j)=>'.'.repeat(pad)+r.map((v,i)=>{const n=[g[j-1]?.[i],g[j+1]?.[i],r[i-1],r[i+1]].filter(q=>q!==undefined);if(v&&!n.includes(v))v=n.sort((p,q)=>n.filter(z=>z===q).length-n.filter(z=>z===p).length)[0];return v?String(v):'.'}).join('')),pal={};
cs.forEach((c,i)=>{const L=(c[0]+c[1]+c[2])/3;pal[i+1]='#'+c.map(v=>Math.max(0,Math.min(255,Math.round((L+(v-L)*1.35)*1.12))).toString(16).padStart(2,'0')).join('')});cb(JSON.stringify({rows,pal}))};im.src='data:image/png;base64,'+b64}
window.__h={stills,bikeFrom,rider:()=>JSON.stringify(saved())};
live();ui();let last=0;(function f(n){if(play&&n-last>80){last=n;tk+=2.5;draw()}requestAnimationFrame(f)})(0);
