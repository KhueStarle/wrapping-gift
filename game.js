'use strict';
// ===== LEVEL =====
// Thắng = đủ vị khách gọi + mọi món vào hộp + kín hộp.
// Level phải được thiết kế để bánh gấp hết mức (đủ vị) luôn vừa khít hộp, bằng nhiều đường gấp và nhiều cỡ bánh khác nhau: không ép một lời giải.
// Obstacle: gi ô giòn, que que quế, da nhân bọc đường (trên bánh), jar ô hũ mứt (trong hộp). intro: obstacle được giới thiệu bằng thẻ khi vào level.
// Mỗi nhân đều thuộc một cặp khách gọi, không có nhân nhiễu. Số nhân và số khách tăng dần.
// Level 1, 2 chỉ có bánh; món lẻ (side) bắt đầu từ Level 3. show: tay chỉ n nước gấp đầu, và lúc xếp cho tới khi pack món đã vào hộp; say: lời cho từng nước. tip: lời nhắc khi vào level.
// cust: khách và món gọi. cr: bánh w x h ô, mỗi ô to sc lần ô hộp. side: món phụ, xếp thành hàng dưới bánh.
const LEVELS=[
{box:[2,2],guided:1,cust:[{t:'meo',o:[{k:'daukem',img:'crepe'}]}],
 cr:{a:{w:2,h:1,sc:2,it:{'0,0':'dau','1,0':'kem'}}},side:{}},
{box:[2,1],show:{n:99,pack:1,say:['Kéo mép bánh, gấp cho dâu chạm kem']},cust:[{t:'tho',o:[{k:'daukem'}]}],
 cr:{a:{w:4,h:2,sc:1,it:{'0,0':'dau','1,0':'kem','2,1':'kem','3,1':'dau'}}},side:{}},
{box:[3,2],tip:'Món lẻ cũng phải vào hộp nhé',cust:[{t:'meo',o:[{k:'daukem'}]},{t:'gau',o:[{k:'chuoisoco'}]}],
 cr:{a:{w:4,h:2,sc:1,it:{'0,0':'dau','0,1':'kem','3,0':'soco','3,1':'chuoi'}}},side:{m:'mi',c:'cookie',d:'cup'}},
{box:[4,2],cust:[{t:'tho',o:[{k:'daukem'}]},{t:'meo',o:[{k:'trungpho'}]}],
 cr:{a:{w:4,h:3,sc:1,it:{'0,1':'dau','1,1':'kem','3,0':'pho','3,2':'trung'}}},side:{m:'mi',n:'keo',c:'cookie',d:'cup'}},
{box:[3,3],cust:[{t:'meo',o:[{k:'daukem'}]},{t:'tho',o:[{k:'chuoisoco'}]},{t:'gau',o:[{k:'trungpho'}]}],
 cr:{a:{w:4,h:3,sc:1,it:{'0,2':'dau','1,0':'kem','3,0':'chuoi','3,1':'soco'}},b:{w:4,h:2,sc:1,it:{'0,0':'trung','1,0':'pho','2,1':'pho','3,1':'trung'}}},side:{m:'mi',n:'keo',c:'cookie'}},
{box:[1,2],intro:'gion',show:{n:1,pack:0,say:['Gấp phần mềm đè lên chỗ giòn']},cust:[{t:'gau',o:[{k:'daukem'}]}],
 cr:{a:{w:4,h:3,sc:1,it:{'0,1':'dau','3,1':'kem'},gi:{'3,1':1,'3,2':1}}},side:{}},
{box:[3,2],cust:[{t:'tho',o:[{k:'daukem'}]},{t:'gau',o:[{k:'chuoisoco'}]}],
 cr:{a:{w:4,h:3,sc:1,it:{'3,2':'dau','3,1':'kem','1,0':'chuoi','0,2':'soco'},gi:{'2,1':1}}},side:{m:'mi',c:'cookie',d:'cup'}},
{box:[2,1],intro:'que',show:{n:1,pack:0,say:['Gấp ở nếp không có que quế']},cust:[{t:'meo',o:[{k:'trungpho'}]}],
 cr:{a:{w:4,h:2,sc:1,it:{'0,0':'trung','1,0':'pho'},que:[[1,1,'H']]}},side:{}},
{box:[3,2],cust:[{t:'tho',o:[{k:'trungpho'}]},{t:'meo',o:[{k:'daukem'}]}],
 cr:{a:{w:4,h:3,sc:1,it:{'1,1':'trung','1,0':'pho','2,2':'dau','3,1':'kem'},gi:{'2,1':1},que:[[0,0,'H']]}},side:{m:'mi',c:'cookie'}},
{box:[2,2],intro:'da',show:{n:2,pack:0,say:['Phủ bánh nóng cho vỏ đường chảy','Đường chảy rồi, ghép chuối với socola']},cust:[{t:'gau',o:[{k:'chuoisoco'}]}],
 cr:{a:{w:4,h:2,sc:1,it:{'0,0':'chuoi','1,0':'soco'},da:{'0,0':1}}},side:{m:'mi',c:'cookie'}},
{box:[4,2],cust:[{t:'meo',o:[{k:'chuoisoco'}]},{t:'tho',o:[{k:'trungpho'}]}],
 cr:{a:{w:4,h:3,sc:1,it:{'0,2':'soco','1,1':'chuoi','3,1':'trung','2,2':'pho'},da:{'1,1':1},que:[[2,0,'V']]}},side:{m:'mi',n:'keo'}},
{box:[3,2],intro:'mut',jar:[[1,0]],show:{n:0,pack:1,say:[]},cust:[{t:'tho',o:[{k:'chuoisoco'}]}],
 cr:{a:{w:4,h:2,sc:1,it:{'0,0':'chuoi','1,0':'soco','2,1':'soco','3,1':'chuoi'}}},side:{m:'mi',c:'cookie'}},
{box:[3,3],jar:[[1,1]],cust:[{t:'meo',o:[{k:'daukem'}]},{t:'tho',o:[{k:'chuoisoco'}]},{t:'gau',o:[{k:'trungpho'}]}],
 cr:{a:{w:4,h:3,sc:1,it:{'0,0':'soco','0,2':'chuoi','1,2':'kem','3,0':'dau'},da:{'3,0':1},gi:{'1,1':1}},b:{w:4,h:2,sc:1,it:{'0,0':'trung','3,1':'pho'}}},side:{m:'mi',n:'keo',c:'cookie'}}];
// thẻ giới thiệu: tên, một câu luật, nút mẫu; dm = bánh mẫu và các nước diễn [mép, số ô]; nước bị chặn hiện dấu nhân
const OBS={
gion:{n:'Bánh giòn',t:'Chỗ giòn không nhấc lên được. Hãy gấp phần mềm đè lên nó.',c:{w:4,h:1,gi:{'3,0':1}},dm:[['R',1],['L',2]]},
que:{n:'Que quế',t:'Gấp đúng nếp có que thì que sẽ gãy. Hãy gấp ở nếp khác.',c:{w:4,h:1,que:[[1,0,'H']]},dm:[['L',2],['L',1]]},
da:{n:'Nhân bọc đường',t:'Phủ lớp bánh nóng lên cho vỏ đường chảy, rồi mới ghép vị được.',c:{w:2,h:2,it:{'0,0':'chuoi','1,0':'soco'},da:{'0,0':1}},dm:[['L',1],['B',1],['L',1]]},
mut:{n:'Hũ mứt',t:'Hũ gắn chặt trong hộp. Xếp các món kín phần còn lại.'}};
const RC={'dau+kem':'daukem','chuoi+soco':'chuoisoco','chuoi+kem':'chuoikem','dau+soco':'dausoco','pho+trung':'trungpho'};
const NAME={daukem:'Dâu kem!',chuoisoco:'Chuối socola!',trungpho:'Trứng phô mai!',chuoikem:'Chuối kem?',dausoco:'Dâu socola?'};
const WHY={gion:'Chỗ giòn không nhấc lên được',que:'Que quế sẽ gãy, gấp nếp khác nhé',da:'Vỏ đường còn cứng, phủ bánh lên đã',same:'Hai nhân giống nhau, chưa gấp được',mix:'Hai nhân này không hợp nhau'};
const mix=(a,b)=>a==b?null:RC[[a,b].sort().join('+')];
let lvN=0,ORD=[],LV,CR,SD,PS;
// ===== LUẬT GẤP =====
// Trên bánh: gi = ô giòn {ô:1}, que = [[x,y,'H'|'V']] nằm vắt từ ô x,y sang ô bên phải (H) hoặc bên dưới (V), da = nhân bọc vỏ đường, chạm lớp bánh nóng thì chảy {ô:1}.
// Trả bánh mới c, vị mới mg, ô kẹt cl, lý do kẹt why ('gion','que','da','same','mix'), ô vừa chảy đường tan.
function fold(c,s,k){const X=s=='L'||s=='R',n=X?c.w:c.h;if(k<1||k*2>n)return null;
 const it={},sd={},mg=[],cl=[],F={},da={},gi={},tan=[],que=[],L=s=='L'||s=='T',ln=L?k:n-k;let why='';
 const mp=(x,y)=>s=='L'?[x<k,(x<k?2*k-1-x:x)-k,y]:s=='R'?[x>=c.w-k,x>=c.w-k?2*(c.w-k)-1-x:x,y]:s=='T'?[y<k,x,(y<k?2*k-1-y:y)-k]:[y>=c.h-k,x,y>=c.h-k?2*(c.h-k)-1-y:y];
 const hit={},no=(q,w)=>{cl.push(q);why=why||w};
 for(let x=0;x<c.w;x++)for(let y=0;y<c.h;y++){const o=[x,y]+'',[f,a,b]=mp(x,y),q=[a,b]+'';(hit[q]=hit[q]||[]).push(o);if(f)sd[q]=1-c.sd[o],F[q]=1;else if(!F[q])sd[q]=c.sd[o];if(c.gi[o]){gi[q]=1;if(f)no(q,'gion')}}
 for(const q in hit){const v=hit[q].filter(o=>c.it[o]),ic=v.some(o=>c.da[o]);
  if(v.length==2){const[a,b]=v.map(o=>c.it[o]),m=mix(a,b);it[q]=a;if(ic){no(q,'da');da[q]=1}else if(m){mg.push([q,m]);it[q]=m}else no(q,a==b?'same':'mix')}
  else if(v.length){it[q]=c.it[v[0]];if(ic)hit[q].length==2?tan.push(q):da[q]=1}}
 for(const[x,y,d]of c.que){const p=mp(x,y),q=mp(x+(d=='H'),y+(d=='V'));if((d=='H')==X&&(X?x:y)+1==ln)no([p[1],p[2]]+'','que');que.push([Math.min(p[1],q[1]),Math.min(p[2],q[2]),d])}
 return{c:{w:X?c.w-k:c.w,h:X?c.h:c.h-k,sc:c.sc,it,sd,da,gi,que,n:c.n+1},mg,cl,why,tan}}
// xoay bánh theo chiều kim đồng hồ
function spin(c){const R=o=>{const n={};for(const q in o){const[a,b]=q.split(',').map(Number);n[[c.h-1-b,a]]=o[q]}return n};return{...c,w:c.h,h:c.w,it:R(c.it),sd:R(c.sd),da:R(c.da),gi:R(c.gi),que:c.que.map(([x,y,d])=>d=='H'?[c.h-1-y,x,'V']:[c.h-2-y,x,'H'])}}
// mép s còn gấp được không (không tính nếp bị chặn)
const can=(c,s)=>[1,2].some(k=>{const r=fold(c,s,k);return r&&!r.cl.length});
const vals=c=>Object.values(c.it),key=c=>[c.w+'x'+c.h,...Object.keys(c.it).sort().map(k=>k+c.it[k]+(c.da[k]?'*':'')),...Object.keys(c.gi).sort().map(k=>'g'+k),...c.que.map(q=>'q'+q).sort()].join();
// món khách gọi mà chiếc bánh p phải làm được
const kinds=()=>ORD.filter(o=>o.k).map(o=>o.k);
const NEED={};let RE={};
function reach(c){const k=key(c);if(RE[k])return RE[k];const q=[[c,null,0]],seen=new Set([k]);for(const[a,f,dp]of q)for(const s of'LRTB')for(let j=1;j<3;j++){const r=fold(a,s,j);if(!r||r.cl.length||seen.has(key(r.c)))continue;seen.add(key(r.c));q.push([r.c,f||[s,j],dp+1])}return RE[k]=q}
const full=(p,c)=>!Object.keys(c.da).length&&NEED[p].every(k=>vals(c).includes(k));
const sz=(c)=>[c.w*c.sc,c.h*c.sc];
function goals(p,c){const o={};for(const[a,f,d]of reach(c))if(full(p,a)){const z=sz(a)+'';z in o||(o[z]=[f||'done',d])}return o}
// ô hộp bị hũ mứt chiếm
const fixed=()=>(LV.jar||[]).map(([a,b])=>[a,b,1,1]);
// xếp các món L=[id,w,h] vào hộp đang có st; món nào cũng xoay được. Trả [id,x,y,xoay] hoặc null
function canPack(L,st){const[BW,BH]=LV.box,used=[...Object.values(st).map(v=>v.slice()),...fixed()];if([...L.map(a=>[0,0,a[1],a[2]]),...used].reduce((a,v)=>a+v[2]*v[3],0)>BW*BH)return null;L=L.slice().sort((a,b)=>b[1]*b[2]-a[1]*a[2]);
 const ok=(x,y,w,h)=>x+w<=BW&&y+h<=BH&&used.every(([a,b,u,v])=>x+w<=a||a+u<=x||y+h<=b||b+v<=y);const go=i=>{if(i==L.length)return[];const[p,W0,H0]=L[i];for(const t of W0==H0||LV.guided?[0]:[0,1]){const w=t?H0:W0,h=t?W0:H0;for(let y=0;y<BH;y++)for(let x=0;x<BW;x++)if(ok(x,y,w,h)){used.push([x,y,w,h]);const r=go(i+1);if(r)return[[p,x,y,t],...r];used.pop()}}return null};return go(0)}
// tổ hợp cỡ bánh còn thắng được, hoặc null nếu hết đường
function plan(){const G=CR.map(p=>goals(p,S.cr[p])),sd=SD.map(p=>[p,...size(p)]);let best=null,bd=99;const go=(i,L,T,d)=>{if(d>=bd)return;if(i==CR.length){if(canPack([...L,...sd],{}))best=T,bd=d;return}for(const z in G[i])go(i+1,[...L,[CR[i],...z.split(',').map(Number)]],{...T,[CR[i]]:G[i][z][0]},d+G[i][z][1])};go(0,[],{},0);return best}
// ===== TRẠNG THÁI & BỐ CỤC =====
let x=document.getElementById('c').getContext('2d'),GH=null;const $=i=>document.getElementById(i),cv=$('c'),g2d=x,lay=document.createElement('canvas'),lx=lay.getContext('2d'),G=$('g'),V={};
// LIST: bộ level đang chơi.
let LIST=LEVELS,NAMES=null;const lvName=i=>NAMES?NAMES[i]:'Level '+(i+1),host=parent!==window&&parent;
let W,H,U,B,HM,S,his=[],D=null,FO=null,FX=[],now=0,pop={},popI={},wig={},lid=0,won=0,idle=0,step=0,help=null,warn=0,tipT,BWn,BHn,PANS,ang={};
const clone=o=>JSON.parse(JSON.stringify(o));
const size=p=>{if(S.cr[p])return sz(S.cr[p]);const a=ART[LV.side[p]];return S.rot[p]?[a[1],a[0]]:[a[0],a[1]]};
function layout(){const d=Math.min(3,devicePixelRatio||1);W=G.clientWidth;H=G.clientHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);
 // ST: chừa tai thỏ / camera, SB: chừa banner và thanh vuốt; đo từ CSS
 const ST=$('sft').offsetHeight,SB=$('sfb').offsetHeight,sm=H-ST-SB<760;G.classList.toggle('sm',sm);[BWn,BHn]=LV.box;top0=ST+(sm?127:149);
 const bs=p=>ART[LV.side[p]],cw=p=>LV.cr[p].w*LV.cr[p].sc,ch=p=>LV.cr[p].h*LV.cr[p].sc,add=(a,b)=>a+b,sg=12,gp=sm?24:30,mid=sm?46:54,sd=SD.length?1:0,sw=SD.reduce((a,p)=>a+bs(p)[0],0),se=sg*Math.max(0,SD.length-1);
 // hai bánh: thử xếp chồng và xếp cạnh nhau, chọn kiểu cho ô to hơn
 const fit=row=>{const wd=row?CR.map(cw).reduce(add):Math.max(...CR.map(cw)),ht=row?Math.max(...CR.map(ch)):CR.map(ch).reduce(add),gx=row?26*(CR.length-1):0,gy=((row?1:CR.length)-(sd?0:1))*gp;
  const fx=top0+(sm?20:26)+mid+gy+(sm?30:36)+(sm?72:86)+SB,u=Math.floor(Math.min((W-(row?46:58)-gx)/wd,sw?(W-58-se)/sw:99,(H-fx)/(BHn+ht+sd),78));return{row,wd,ht,gx,gy,fx,u}};
 const F=CR.length>1&&fit(1).u>fit(0).u?fit(1):fit(0);U=F.u;const sp=Math.max(0,H-F.fx-U*(BHn+F.ht+sd))/3;
 B={x:(W-BWn*U)/2,y:top0+(sm?20:26)+sp};const wy=B.y+BHn*U+mid+(sm?14:17)+sp,cwd=Math.max(F.wd*U+F.gx,sw*U+se),L=(W-cwd)/2;HM={};let y=wy;
 if(F.row){let a=(W-F.wd*U-F.gx)/2;for(const p of CR){HM[p]={x:a+cw(p)*U/2,y:y+F.ht*U/2};a+=cw(p)*U+26}y+=F.ht*U+gp}else for(const p of CR){HM[p]={x:W/2,y:y+ch(p)*U/2};y+=ch(p)*U+gp}
 if(!sd)y-=gp;else{let a=(W-sw*U-se)/2;for(const p of SD){HM[p]={x:a+bs(p)[0]*U/2,y:y+U/2};a+=bs(p)[0]*U+sg}y+=U}
 const mg=F.row?11:16;PANS=[L-mg,wy-15,cwd+2*mg,y-wy+30];$('tip').style.top=$('lb').style.top=(B.y+BHn*U+(sm?17:21)+sp*.4)+'px'}
let top0=149;
const home=p=>{if(!S.pos[p])return HM[p];const[w,h]=size(p);return{x:B.x+(S.pos[p][0]+w/2)*U,y:B.y+(S.pos[p][1]+h/2)*U}};
const boxed=no=>{const o={};for(const p of PS)if(S.pos[p]&&p!=no)o[p]=[...S.pos[p],...size(p)];return o};
function fits(p,c,r){const[w,h]=size(p);return c>=0&&r>=0&&c+w<=BWn&&r+h<=BHn&&[...Object.values(boxed(p)),...fixed()].every(([a,b,u,v])=>c+w<=a||a+u<=c||r+h<=b||b+v<=r)}
let AC,mute=false;
function snd(f,t=.12,ty='sine',v=.13,dl=0,to){if(mute)return;try{AC=AC||new(window.AudioContext||webkitAudioContext);const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+dl;o.type=ty;o.frequency.setValueAtTime(f,a);if(to)o.frequency.exponentialRampToValueAtTime(to,a+t);g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.001,a+t);o.connect(g).connect(AC.destination);o.start(a);o.stop(a+t)}catch(e){}}
const col=['#ffd24a','#ff7fa0','#fff','#7fd6c2'];
function burst(a,b,n,heart){for(let i=0;i<n;i++){const t=Math.random()*7,v=1.5+Math.random()*4;FX.push({x:a,y:b,vx:Math.cos(t)*v,vy:Math.sin(t)*v-2,l:1,r:3+Math.random()*4,c:heart?'#ff5d86':col[i%4],a:t,h:heart})}}
// tên vị hiện ở khoảng trống giữa hộp và thớt, không đè lên hình
let lbT;function label(t,ms,cls){const e=$('lb');clearTimeout(lbT);e.textContent=t;e.className='lb on '+(cls||'');lbT=setTimeout(()=>e.classList.remove('on'),ms)}
function tip(t,ms,dl,re){clearTimeout(tipT);const e=$('tip');e.classList.remove('on','act');if(!t)return;tipT=setTimeout(()=>{e.textContent=t;e.classList.toggle('act',!!re);if(re){const b=document.createElement('button');b.textContent='Chơi lại';b.onclick=()=>start();e.append(b)}e.classList.add('on');if(ms)tipT=setTimeout(()=>e.classList.remove('on'),ms)},dl||60)}
// ===== TIẾN TRÌNH =====
const made=o=>o.k?CR.some(p=>vals(S.cr[p]).includes(o.k)):!!S.pos[o.side];
const allMade=()=>CR.every(p=>full(p,S.cr[p]));
// ===== KHÁCH =====
// quầy có tối đa 2 khách; khách còn chờ dồn góc trái, vẫn thấy món gọi. Khách ở quầy đủ vị thì nhường chỗ cho khách đang chờ
let seats=[],gone=[],cuT;
const served=c=>c.o.every(made),queue=()=>LV.cust.map((c,i)=>i).filter(i=>!seats.includes(i)&&!gone.includes(i));
function people(){const od=i=>`<div class="od">${LV.cust[i].o.map(o=>`<div class="o" data-i="${ORD.indexOf(o)}"><img src="${SRC[o.img||o.k]}" alt=""><i><svg viewBox="0 0 20 20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5.5 10.5 3 3 6-7"/></svg></i></div>`).join('')}</div>`,kh=i=>`<div class="kh" id="kh${i}"></div>`,q=queue();
 $('cu').className='cu n'+seats.length+(LV.cust.length>2?' many':'');$('cu').innerHTML=(q.length?`<div class="q">${q.map(i=>`<div class="w">${od(i)}${kh(i)}</div>`).join('')}</div>`:'')+seats.map(i=>`<div class="k">${kh(i)}${od(i)}</div>`).join('');marks()}
function marks(){document.querySelectorAll('#cu .o').forEach(e=>e.classList.toggle('ok',made(ORD[e.dataset.i])));
 LV.cust.forEach((c,i)=>{const e=$('kh'+i);if(!e)return;const m=won?2:c.o.some(made)?1:0;if(e.dataset.m!=m){if(m&&e.dataset.m)hop(i);e.dataset.m=m;e.innerHTML=CAT(m,c.t)}});
 const n=LV.cust.filter(c=>!served(c)).length,e=$('cn');if(e.textContent!=n){e.textContent=n;const b=$('ct');b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop')}
 const a=seats.findIndex(i=>served(LV.cust[i])),w=queue().find(i=>!served(LV.cust[i]));clearTimeout(cuT);if(!won&&a>=0&&w!=null)cuT=setTimeout(()=>{gone.push(seats[a]);seats[a]=w;people();hop(w)},1400)}
function refresh(dl){idle=now;help=null;warn=0;marks();
 if(won){step=9;return tip()}
 if(LV.guided){step=S.cr.a.n?1:0;return tip(['Gấp đôi bánh lại','Bỏ bánh vào hộp'][step],0,dl)}
 step=5;const pl=plan();
 if(!pl){ // hết đường thắng: báo ngay khi ra vị sai, khi bánh hết nếp gấp, hoặc khi đủ vị mà không vừa hộp
   const odd=CR.some(p=>vals(S.cr[p]).some(v=>NAME[v]&&!kinds().includes(v))),lost=CR.some(p=>!Object.keys(goals(p,S.cr[p])).length),stop=CR.some(p=>!full(p,S.cr[p])&&![...'LRTB'].some(s=>can(S.cr[p],s)));
  if(lost&&odd)stuck('Khách không gọi vị này',dl);else if(stop)stuck('Bánh này hết đường gấp',dl);else if(allMade())stuck('Cỡ này không xếp vừa hộp',dl);else{warn=1;tip()}return}
 if(coached(pl))return coach(pl,dl);
 if(LV.tip&&!his.length){for(const p of SD)wig[p]=now+600;return tip(LV.tip,4500,dl)}
 if(allMade()&&!Object.keys(boxed()).length)return tip(canPack(PS.map(p=>[p,...size(p)]),{})?'Đủ vị rồi, xếp vào hộp, chạm để xoay':'Đủ vị rồi, gấp nhỏ thêm cho vừa hộp',3000,dl);tip()}
// chỉ bước kế tiếp theo đúng thế bánh hiện tại, người chơi vẫn được gấp cách khác. dl<0: chỉ hiện tay, giữ lời đang báo
function coach(pl,dl){let t;const p=CR.find(p=>pl[p]!='done');
 if(p){let b=pl[p];const c=S.cr[p];for(const q of'BTRL')for(const k of[2,1]){const r=fold(c,q,k);if(r&&r.mg.length+r.tan.length&&!r.cl.length&&Object.keys(goals(p,r.c)).length)b=[q,k]} // ưu tiên nếp làm chảy đường hoặc ghép vị ngay
  help={fold:[p,...b]};t=LV.show.say[his.length]||'Bánh còn to hơn hộp, gấp tiếp nhé'}
 else{const L=PS.filter(q=>!S.pos[q]),r=canPack(L.map(q=>[q,...size(q)]),boxed());if(!r||!r.length)return;const q=r.find(v=>v[3])||r[0],[w,h]=size(q[0]);if(q[3]){help={tap:q[0]};t=S.cr[q[0]]?h>w?'Bánh nằm dọc, chạm để xoay ngang':'Bánh nằm ngang, chạm để xoay dọc':'Chạm vào món này để xoay'}else{help={move:[q[0],{x:B.x+(q[1]+w/2)*U,y:B.y+(q[2]+h/2)*U},w,h]};t=PS.length>1?'Xếp quanh hũ mứt cho kín hộp':'Kéo bánh vào cho kín hộp'}}
 dl<0||tip(t,0,dl)}
const coached=pl=>LV.show&&(CR.some(p=>pl[p]!='done')?his.length<LV.show.n:Object.keys(boxed()).length<LV.show.pack);
// hết đường thắng: lời báo kèm nút Chơi lại ngay tại chỗ
function stuck(t,dl){tip(t,0,dl,1);help={redo:1}}
function hint(){if(won||FO&&!FO.demo||D)return;snd(620,.08,'triangle',.12);idle=now-500;if(LV.guided)return;const pl=plan();if(!pl)return stuck('Hết đường gấp rồi');
 const L=PS.filter(p=>!S.pos[p]).map(p=>[p,...size(p)]),r=allMade()&&canPack(L,boxed());
 if(!r)for(const p of CR)if(pl[p]!='done'){if(S.pos[p]){help={move:[p,HM[p]]};return tip('Lấy bánh ra để gấp tiếp',2600)}help={fold:[p,...pl[p]]};return tip('Thử gấp mép này xem',2600)}
 if(!r)return stuck('Xếp thế này còn vướng');
 if(r.length){const[p,a,b,t]=r[0],[w,h]=size(p);if(t){help={tap:p};return tip('Chạm vào món này để xoay',2600)}help={move:[p,{x:B.x+(a+w/2)*U,y:B.y+(b+h/2)*U},w,h]};tip('Đặt vào ô này nhé',2600)}}
function hop(i){const c=$('kh'+i);c.classList.remove('hop');void c.offsetWidth;c.classList.add('hop')}
const save=()=>his.push(clone(S));
// ===== VẼ =====
const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)},E=t=>(1-Math.cos(Math.PI*Math.min(1,Math.max(0,t))))/2,pic=(k,cx,cy,w,h)=>IMG[k].complete&&x.drawImage(IMG[k],cx-w/2,cy-h/2,w,h);
// --- bánh gấp đôi kiểu lật (Level 1)
function flap(s,th,top){const c=Math.cos(th),n=Math.sin(th),N=c>.999?1:40,w=2*U,im=c>=0?[IMG.inn,IMG[top+(s>0?'M':'')]]:[IMG.out];
 for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N,h=2*U*(N<2?1:1+.2*n*t1),sg=c<0?-1:1;x.save();x.scale((s<0?1:-1)*sg,1);for(const g of im)g.complete&&x.drawImage(g,(1-t1)*400,0,400/N,400,-t1*w*Math.abs(c)-.4,-h/2-n*t1*U*.28,w*Math.abs(c)/N+.8,h);x.restore()}
 if(n>.02&&x==g2d){x.save();x.globalAlpha=.2*n;x.fillStyle=c>=0?'#fff':'#7a3b12';const e=s*w*c,h=2*U*(1+.2*n);x.beginPath();x.moveTo(0,-U);x.lineTo(e,-h*.42-n*U*.28);x.lineTo(e,h*.42-n*U*.28);x.lineTo(0,U);x.fill();x.restore()}}
// lớp mờ xem trước nếp gấp, vẽ riêng một lớp rồi phủ lên; bánh thật không đổi
function layer(al,fn){const w=Math.max(cv.width,480),h=Math.max(cv.height,300),to=x;if(lay.width!=w||lay.height!=h){lay.width=w;lay.height=h}lx.setTransform(1,0,0,1,0,0);lx.clearRect(0,0,w,h);lx.setTransform(to.getTransform());x=lx;fn();x=to;x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=al;x.drawImage(lay,0,0);x.restore()}
function drawBig(p,up){const c=S.cr[p];
 if(!c.n){const f=FO&&FO.p==p?FO:null,s=f?f.s:-1,th=f?f.th:0;x.save();x.shadowColor='#4b243066';x.shadowBlur=12;x.shadowOffsetY=6;x.fillStyle='#ffe7b0';rr(s>0?-1.88*U:0,-.92*U,1.88*U,1.84*U,s>0?[U*.9,0,0,U*.9]:[0,U*.9,U*.9,0]);x.fill();x.restore();
  flap(-s,0,s<0?'kem':'dau');if(f){x.save();x.globalAlpha=.28;x.fillStyle='#4b2430';x.beginPath();x.ellipse(s*U*Math.cos(th),8,Math.max(6,U*Math.abs(Math.cos(th))),U*.92,0,0,7);x.fill();x.restore()}flap(s,th,s<0?'dau':'kem');
  if(!f||th<1.2){x.strokeStyle='#c9803a';x.lineWidth=3.5;x.setLineDash([9,8]);x.lineDashOffset=-now/60;x.beginPath();x.moveTo(0,-U+7);x.lineTo(0,U-7);x.stroke();x.setLineDash([])}if(GH&&GH.big&&!f)layer(.62*GH.al,()=>flap(GH.s,GH.th,GH.s<0?'dau':'kem'))}
 else{x.scale(c.sd['0,0']&&c.fr=='R'?-1:1,1);x.shadowColor='#4b243055';x.shadowBlur=up?22:9;x.shadowOffsetY=up?18:5;pic('crepe',0,0,U*1.96,U*1.96)}}
// --- bánh nhiều ô
function sheet(c,flip){const w=c.w*U,h=c.h*U,r=U*.36;x.save();rr(1,1,w-2,h-2,r);x.clip();for(let i=0;i<c.w;i++)for(let j=0;j<c.h;j++){const o=flip?1-c.sd[[i,j]]:c.sd[[i,j]],a=i*U,b=j*U;x.fillStyle=o?'#f4b863':'#ffe7b0';x.fillRect(a-.4,b-.4,U+.8,U+.8);x.fillStyle=o?'#dd944099':'#f8d591';const z=(i*7+j*5)%3;for(const[u,v,q]of[[.16+z*.05,.2,.075],[.82,.3+z*.1,.055],[.22,.82-z*.05,.06],[.78,.84,.08]]){x.beginPath();x.ellipse(a+u*U,b+v*U,q*U*1.2,q*U*.85,0,0,7);x.fill()}if(c.gi[[i,j]])pic('gion',a+U/2,b+U/2,U,U)}
 x.strokeStyle='#a8632599';x.lineWidth=2;x.setLineDash([]);x.beginPath();for(let i=1;i<c.w;i++){x.moveTo(i*U,3);x.lineTo(i*U,h-3)}for(let j=1;j<c.h;j++){x.moveTo(3,j*U);x.lineTo(w-3,j*U)}x.stroke();x.setLineDash([]);x.restore();x.strokeStyle=K;x.lineWidth=2.6;rr(1.3,1.3,w-2.6,h-2.6,r);x.stroke()}
function prints(p,c){for(const[i,j,d]of c.que){x.save();d=='H'?x.translate((i+1)*U,(j+.82)*U):(x.translate((i+.82)*U,(j+1)*U),x.rotate(Math.PI/2));pic('que',0,0,U*1.6,U*.4);x.restore()}
 for(const q in c.it){const[i,j]=q.split(',').map(Number),t=(now-(popI[p+q]||-1e9))/480;pic(c.it[q],(i+.5)*U,(j+.5)*U,...Array(2).fill(U*(c.da[q]?.64:.84)*(t<1?1+Math.sin(t*Math.PI)*.42*(1-t*.3):1)));if(c.da[q])pic('da',(i+.5)*U,(j+.5)*U,U*.96,U*.96)}}
// phần bánh lật qua nếp f = {s,d}, gốc toạ độ ở góc trái trên của bánh
function flapGrid(p,c,f){const X=f.s=='L'||f.s=='R',w=c.w*U,h=c.h*U,n=X?w:h,far=f.s=='R'||f.s=='B',cr=far?n-f.d:f.d;x.save();X?(x.translate(2*cr,0),x.scale(-1,1)):(x.translate(0,2*cr),x.scale(1,-1));const a=far?cr:-30,b=far?n+30:cr;x.beginPath();X?x.rect(a,-30,b-a,h+60):x.rect(-30,a,w+60,b-a);x.clip();sheet(c,1);prints(p,c);x.restore();
 const e=far?cr-f.d:cr+f.d;x.strokeStyle=K;x.lineWidth=2.6;x.beginPath();X?(x.moveTo(cr,1),x.lineTo(cr,h-1)):(x.moveTo(1,cr),x.lineTo(w-1,cr));x.stroke()}
// ô nhân sẽ ghép (xanh) hoặc bị kẹt (đỏ) nếu gấp k ô từ mép s
function rings(c,s,k){const r=fold(c,s,k),ox=s=='L'?k:0,oy=s=='T'?k:0,ring=(q,co)=>{const[i,j]=q.split(',').map(Number);x.strokeStyle=co;x.lineWidth=4;rr((i+ox)*U+3,(j+oy)*U+3,U-6,U-6,U*.24);x.stroke()};for(const m of r.mg)ring(m[0],'#2fae54');for(const q of r.tan)ring(q,'#2fae54');for(const q of r.cl)ring(q,'#f0384f')}
function drawGrid(p,up){const c=S.cr[p],w=c.w*U,h=c.h*U,f=FO&&FO.p==p?FO:null;x.translate(-w/2,-h/2-(up?8:0));
 if(!f){x.save();x.shadowColor='#4b243066';x.shadowBlur=up?22:9;x.shadowOffsetY=up?18:4;x.fillStyle='#c97f35';const th=Math.min(4,c.n)*2;rr(0,0,w,h+th,U*.36);x.fill();x.restore();
  if(c.n){x.fillStyle='#fff';x.strokeStyle=K;x.lineWidth=2;for(let a=U*.42;a<w-U*.3;a+=U*.34){x.beginPath();x.arc(a,h+1,U*.13,0,7);x.fill();x.stroke()}}sheet(c,0);prints(p,c)}
 else{const X=f.s=='L'||f.s=='R',n=X?w:h,far=f.s=='R'||f.s=='B',d=f.d,cr=far?n-d:d,e=far?cr-d:cr+d;
  const rect=(a,b)=>X?x.rect(a,-30,b-a,h+60):x.rect(-30,a,w+60,b-a),base=()=>{x.beginPath();far?rect(-30,cr):rect(cr,n+30);x.clip()};
  const fl=()=>{X?(x.translate(2*cr,0),x.scale(-1,1)):(x.translate(0,2*cr),x.scale(1,-1));x.beginPath();far?rect(cr,n+30):rect(-30,cr);x.clip()};
  x.save();base();sheet(c,0);x.beginPath();x.rect(0,0,w,h);x.clip();const g=X?x.createLinearGradient(e,0,e+(far?-14:14),0):x.createLinearGradient(0,e,0,e+(far?-14:14));g.addColorStop(0,'#6b354666');g.addColorStop(1,'#6b354600');x.fillStyle=g;x.beginPath();far?rect(e-14,e):rect(e,e+14);x.fill();x.restore();
  x.save();fl();sheet(c,1);x.restore();
  x.save();x.beginPath();x.rect(0,0,w,h);x.clip();const g2=X?x.createLinearGradient(cr,0,e,0):x.createLinearGradient(0,cr,0,e);g2.addColorStop(0,'#6b354655');g2.addColorStop(.25,'#6b354600');g2.addColorStop(.6,'#ffffff55');g2.addColorStop(1,'#ffffff00');x.fillStyle=g2;x.beginPath();far?rect(e,cr):rect(cr,e);x.fill();x.restore();
  x.save();base();prints(p,c);x.restore();x.save();fl();prints(p,c);x.restore();
  if(f.k&&!f.auto)rings(c,f.s,f.k)}
 if(!f&&!up&&!S.pos[p]&&!won){const b=Math.sin(now/300)*1.5;for(const s of'LRTB'){const V2=s=='L'||s=='R';if(!can(c,s))continue;const px=s=='L'?-6-b:s=='R'?w+6+b:w/2,py=s=='T'?-6-b:s=='B'?h+6+b:h/2,l=Math.min(17,U*.36);x.fillStyle='#ff7fa0';x.strokeStyle='#fff';x.lineWidth=2.6;rr(px-(V2?6:l),py-(V2?l:6),V2?12:2*l,V2?2*l:12,6);x.fill();x.stroke()}}
 if(!f&&!up&&GH&&GH.p==p){if(GH.d>1)layer(.68*GH.al,()=>flapGrid(p,c,GH));if(GH.k){x.save();x.globalAlpha=GH.al;rings(c,GH.s,GH.k);x.restore()}}}
function drawP(p){const v=V[p],up=D&&D.p==p&&D.m=='move',q=wig[p]>now?Math.sin(now/25)*6*(wig[p]-now)/400:0;x.save();
 if(S.cr[p]){x.translate(v.x+q,v.y);const t=(now-(pop[p]||-1e9))/650,k=t<1?Math.sin(t*Math.PI*3)*(S.cr[p].sc>1?.17:.09)*(1-t):0;x.rotate(ang[p]||0);x.scale(1+k,1-k);S.cr[p].sc>1?drawBig(p,up):drawGrid(p,up)}
 else{const[w,h]=size(p);x.shadowColor='#4b243055';x.shadowBlur=up?20:7;x.shadowOffsetY=up?16:4;x.translate(v.x+q,v.y-(up?8:0));x.rotate((S.rot[p]?-Math.PI/2:0)+(ang[p]||0));const g=ART[LV.side[p]];pic(LV.side[p],0,0,g[0]*U*.94,g[1]*U*.95)}x.restore()}
// ô đặt được gần nhất; nếu không có thì trả ô đang đè với cờ sai
function cand(){if(!D||D.m!='move')return null;const v=V[D.p],[w,h]=size(D.p),fx=(v.x-B.x)/U-w/2,fy=(v.y-B.y)/U-h/2;if(v.x<B.x-U*.6||v.x>B.x+(BWn+.6)*U||v.y<B.y-U*.6||v.y>B.y+(BHn+.35)*U+(LV.guided?U*.3:0))return null;
 let best=null,bd=LV.guided?9:.95;for(let r=0;r<BHn;r++)for(let c=0;c<BWn;c++)if(fits(D.p,c,r)){const d=Math.hypot(c-fx,r-fy);if(d<bd)bd=d,best=[c,r,true]}return best||[Math.round(fx),Math.round(fy),false]}
function drawBox(){const w=BWn*U,h=BHn*U;x.save();x.shadowColor='#8a3a4c55';x.shadowBlur=14;x.shadowOffsetY=9;x.fillStyle='#d65478';rr(B.x-12,B.y-12,w+24,h+30,24);x.fill();x.restore();x.fillStyle='#ff8fae';rr(B.x-12,B.y-12,w+24,h+24,24);x.fill();x.fillStyle='#fff';rr(B.x-3,B.y-3,w+6,h+6,14);x.fill();
 for(let i=0;i<BWn;i++)for(let j=0;j<BHn;j++){x.fillStyle=(i+j)%2?'#ffe9ee':'#ffdbe4';rr(B.x+i*U+2,B.y+j*U+2,U-4,U-4,U*.14);x.fill()}
 for(const[i,j]of LV.jar||[])pic('mut',B.x+(i+.5)*U+(wig.jar>now?Math.sin(now/25)*4:0),B.y+(j+.5)*U,U*.98,U*.98);
 const c=cand();if(c){const[a,b]=size(D.p);x.fillStyle=c[2]?'#67d07ab8':'#ff5d6ba8';for(let i=0;i<a;i++)for(let j=0;j<b;j++){const u=c[0]+i,v=c[1]+j;if(u<0||v<0||u>=BWn||v>=BHn)continue;rr(B.x+u*U+2,B.y+v*U+2,U-4,U-4,U*.14);x.fill()}}}
const empty=()=>BWn*BHn-fixed().length-Object.values(boxed()).reduce((a,v)=>a+v[2]*v[3],0);
// vệt sáng quét qua hộp lúc vừa khít
function drawGlow(){if(!won)return;const t=(now-won)/800;if(t>1)return;const w=BWn*U,h=BHn*U;x.save();rr(B.x-3,B.y-3,w+6,h+6,14);x.save();x.clip();const a=B.x-w*.5+t*w*2,g=x.createLinearGradient(a-U,0,a+U,U);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(B.x-5,B.y-5,w+10,h+10);x.restore();x.strokeStyle='#ffd24a';x.globalAlpha=Math.sin(t*Math.PI);x.lineWidth=8;x.stroke();x.restore()}
function drawLid(){if(lid<=0)return;const w=BWn*U,h=BHn*U,e=1-Math.pow(1-lid,3),y=B.y-12-(1-e)*(B.y+h+60);x.save();x.shadowColor='#8a3a4c66';x.shadowBlur=16;x.shadowOffsetY=8;x.fillStyle='#ff7fa0';rr(B.x-15,y,w+30,h+27,26);x.fill();x.restore();x.strokeStyle='#ffc0d0';x.lineWidth=5;rr(B.x-3,y+12,w+6,h+3,18);x.stroke();
 const cx=B.x+w/2,cy=y+h/2+13,z=Math.max(U,56);x.fillStyle='#fff';x.beginPath();x.ellipse(cx,cy+z*.18,z*.34,z*.28,0,0,7);x.fill();for(const[a,b]of[[-.42,-.12],[-.15,-.34],[.15,-.34],[.42,-.12]]){x.beginPath();x.ellipse(cx+a*z,cy+b*z,z*.13,z*.16,0,0,7);x.fill()}}
function hand(px,py,al,press,dn){x.save();x.globalAlpha=al;x.translate(px,py);const z=(press?1:1.14)*(U<50?.82:1);x.scale(z,dn?-z:z);if(press){x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(0,4,17,0,7);x.stroke()}
 x.shadowColor='#6b354666';x.shadowBlur=8;x.shadowOffsetY=5;x.fillStyle='#fff';x.strokeStyle=K;x.lineWidth=3;x.lineJoin='round';const p=new Path2D('M-7 4C-7-7 7-7 7 4V22C10 17 18 18 19 23 23 20 29 22 29 28 34 27 37 30 37 35V48C37 60 29 68 17 68H11C3 68-2 64-7 57L-18 41C-22 34-14 29-9 34L-7 37Z');x.fill(p);x.shadowColor='transparent';x.stroke(p);x.restore()}
function guide(){GH=null;const off=()=>{if(FO&&FO.demo)FO=null};if(D||won||(FO&&!FO.demo))return off();
 if(warn&&now-idle>7000){warn=0;stuck('Gấp thế này không xong được')}
 let h=help;if(LV.guided)h=step==0?{big:1}:{move:['a',{x:B.x+U,y:B.y+U},2,2]};
 if(!h||now-idle<500)return off();const T=2500,P=h.big?T:h.redo?1e9:4300,t=(now-idle-500)%P/T; // tay chỉ và lớp mờ lặp lại sau 4,3 giây
 if(t>1&&!h.redo)return off();const al=t<.08?t/.08:t>.86?(1-t)/.14:1,e=E((t-.2)/.5),pr=t>.15&&t<.78;
 if(h.big){const a=e*Math.PI*.98;GH={big:1,s:-1,th:a,al};return hand(V.a.x-1.72*U*Math.cos(a),V.a.y+8-Math.sin(a)*U*.3,al,pr)}
 if(h.redo){const o=document.querySelector('#tip.act.on button');if(!o)return;const b=o.getBoundingClientRect(),g=G.getBoundingClientRect();return hand(b.left-g.left+b.width/2,b.bottom-g.top+4+Math.abs(Math.sin(now/260))*12,1,0)}
 if(h.tap)return hand(V[h.tap].x,V[h.tap].y+4,1,Math.sin(now/220)>0);
 if(h.fold){const[p,s,k]=h.fold,c=S.cr[p],v=V[p],w=c.w*U/2,g=c.h*U/2,d=2*k*U*e;GH={p,s,d:d/2,k:e>.7?k:0,al};return hand(s=='L'?v.x-w+d:s=='R'?v.x+w-d:v.x,s=='T'?v.y-g+d:s=='B'?v.y+g-d:v.y,al,pr)}
 const[p,b,w,g]=h.move,a=home(p);if(w){x.save();x.globalAlpha=.6*al;x.setLineDash([9,7]);x.lineWidth=4;x.strokeStyle='#e8456f';rr(b.x-w*U/2+4,b.y-g*U/2+4,w*U-8,g*U-8,12);x.stroke();x.restore()}hand(a.x+(b.x-a.x)*e,a.y+(b.y-a.y)*e+6,al,pr)}
// thẻ giới thiệu obstacle: diễn bằng chính hình và luật gấp của game trên một bánh mẫu
let obT=0;const oc=$('oc'),ox=oc.getContext('2d');
function mark(ok,a,b){ox.save();ox.translate(a,b);ox.fillStyle=ok?'#54c46b':'#f0384f';ox.strokeStyle='#fff';ox.lineWidth=4;ox.lineCap=ox.lineJoin='round';ox.beginPath();ox.arc(0,0,17,0,7);ox.fill();ox.stroke();ox.beginPath();ok?(ox.moveTo(-7,1),ox.lineTo(-2,6),ox.lineTo(8,-5)):(ox.moveTo(-6,-6),ox.lineTo(6,6),ox.moveTo(6,-6),ox.lineTo(-6,6));ox.stroke();ox.restore()}
function demo(){const o=OBS[LV.intro],keep=[x,U,S,FO,B,BWn,BHn,D,GH];ox.setTransform(2,0,0,2,0,0);ox.clearRect(0,0,240,150);x=ox;D=FO=GH=null;
 if(o.c){let c=mkC(o.c);const n=o.dm.length,T=3600,t=(now-obT)%(T*n),i=t/T|0,q=t-i*T;for(let j=0;j<i;j++){const r=fold(c,...o.dm[j]);if(!r.cl.length&&j<n-1)c=r.c}
  const[s,k]=o.dm[i],r=fold(c,s,k),bad=r.cl.length,m=q>1900&&q<3100;U=50;S={cr:{z:c},pos:{z:1}};const e=E((q-500)/1300)*(bad?r.why=='gion'?.5:.7:1);GH={p:'z',s,d:e*k*U,k:m&&!bad?k:0,al:Math.min(1,Math.max(0,(3400-q)/300))};
  ox.save();ox.translate(120+(bad&&q>1800&&q<2150?Math.sin(now/22)*3:0),95);drawGrid('z');ox.restore();if(m)mark(!bad,120,20)}
 else{U=50;B={x:70,y:36};BWn=BHn=2;const t=(now-obT)%4600/4600,go=(k,a,b,w,t0)=>{const e=E((t-t0)/.14);pic(k,a,b-(1-e)*46,w*U*.94,U*.95)},J=LV.jar,h=S;LV.jar=[[1,0]];S={cr:{},pos:{},rot:{}};drawBox();S=h;LV.jar=J;if(t>.14)go('mi',B.x+U,B.y+1.5*U,2,.14);if(t>.4)go('cookie',B.x+U/2,B.y+U/2,1,.4);if(t>.6&&t<.97)mark(1,B.x+2*U+32,B.y+U)}
 [x,U,S,FO,B,BWn,BHn,D,GH]=keep}
$('og').onclick=()=>{$('ob').classList.remove('on');idle=now;refresh()};
function loop(t){const dt=Math.min(40,t-now||16);now=t;const k=1-Math.pow(.0000004,dt/1000);
 for(const p of PS){if(D&&D.p==p&&D.m=='move')continue;const h=home(p);V[p].x+=(h.x-V[p].x)*k;V[p].y+=(h.y-V[p].y)*k}
 for(const p in ang)ang[p]*=1-k;
 if(FO&&FO.auto){FO.t+=dt;const e=Math.min(1,FO.t/FO.ms),v=FO.a+(FO.to-FO.a)*(1-Math.pow(1-e,2));FO.big?FO.th=v:FO.d=v;if(e>=1){const f=FO;FO=null;if(f.ok)folded(f.p,f.big?(f.s<0?'L':'R'):f.s,f.k);else if(LV.show){const pl=plan();pl&&coached(pl)&&coach(pl,f.k?-1:0)}}}
 if(won&&lid<1&&now-won>1150)lid=Math.min(1,lid+dt/420);
 x.clearRect(0,0,W,H);x.fillStyle='#ffe9d2';x.fillRect(0,top0-1,W,H);x.fillStyle='#fff';x.fillRect(0,top0-4,W,9);x.fillStyle='#eec3a4';x.fillRect(0,top0+5,W,3);
 const[a,b,c,d]=PANS,R=26;x.save();x.shadowColor='#8a3a4c55';x.shadowBlur=14;x.shadowOffsetY=8;x.fillStyle='#b9794a';rr(a,b,c,d+5,R);x.fill();x.restore();x.fillStyle='#d79c69';rr(a,b,c,d,R);x.fill();x.strokeStyle='#e8b888';x.lineWidth=3;rr(a+6,b+6,c-12,d-12,R-6);x.stroke();
 drawBox();for(const p of PS.filter(p=>S.pos[p]).concat(CR.filter(p=>!S.pos[p]),SD.filter(p=>!S.pos[p])).filter(p=>!D||p!=D.p))drawP(p);if(D)drawP(D.p);drawGlow();drawLid();
 FX=FX.filter(f=>f.l>0);for(const f of FX){f.x+=f.vx*dt/16;f.y+=f.vy*dt/16;f.vy+=(f.h?-.02:.14)*dt/16;f.l-=dt/950;x.globalAlpha=Math.min(1,Math.max(0,f.l*2));
  if(f.h){x.fillStyle=f.c;x.save();x.translate(f.x,f.y);x.scale(f.r/7,f.r/7);x.fill(new Path2D('M0 10C-20-3-11-17 0-7 11-17 20-3 0 10Z'));x.restore()}
  else{x.save();x.translate(f.x,f.y);x.rotate(f.a+f.l*6);x.fillStyle=f.c;x.fillRect(-f.r,-f.r/2,f.r*2,f.r);x.restore()}x.globalAlpha=1}
 $('ob').classList.contains('on')?demo():guide();requestAnimationFrame(loop)}
// ===== HÀNH ĐỘNG =====
function folded(p,s,k){const c=S.cr[p],r=fold(c,s,k);save();const v=V[p],q=k*c.sc*U/2;S.cr[p]=r.c;r.c.fr=s;v.x+=s=='L'?q:s=='R'?-q:0;v.y+=s=='T'?q:s=='B'?-q:0;pop[p]=now;for(const i in popI)delete popI[i];
 snd(210,.16,'triangle',.22,0,120);navigator.vibrate&&navigator.vibrate(20);let bad=0,good=0;const lb=[];
 r.mg.forEach(([z,m],i)=>{const[a,b]=z.split(',').map(Number),u=c.sc*U,px=v.x-r.c.w*u/2+(a+.5)*u,py=v.y-r.c.h*u/2+(b+.5)*u;popI[p+z]=now;const no=!kinds().includes(m);no?bad++:good++;burst(px,py,14);no||burst(px,py,6,1);lb.push(c.sc>1?'Crepe dâu kem!':NAME[m])});
 for(const z of r.tan){const[a,b]=z.split(',').map(Number),px=v.x+(a+.5-r.c.w/2)*U,py=v.y+(b+.5-r.c.h/2)*U;popI[p+z]=now;for(let i=0;i<16;i++)FX.push({x:px,y:py,vx:(Math.random()-.5)*7,vy:-Math.random()*4-1,l:1,r:3+Math.random()*3,c:i%3?'#f5a623':'#ffe08a',a:i});lb.push('Đường chảy rồi!');snd(1400,.25,'sine',.12,.05,500)}
 if(good){[660,880,1180].forEach((f,i)=>snd(f,.18,'sine',.14,.08+i*.08))}else if(bad)snd(400,.2,'sine',.12,.1,300);refresh(lb.length?1250:0);if(lb.length)label([...new Set(lb)].join(' '),1150,bad?'bad':'')}
function put(p,c,r,old){if(!old)save();S.pos[p]=[c,r];pop[p]=now;snd(420,.1,'triangle',.22,0,640);const h=home(p);burst(h.x,h.y+size(p)[1]*U*.4,7);refresh();
 if(PS.every(p=>S.pos[p])&&allMade()&&!empty()){won=now;host&&host.postMessage({fold:1,won:lvN,folds:CR.reduce((a,q)=>a+S.cr[q].n,0)},'*');refresh();for(const q of PS)pop[q]=now;label('Vừa khít!',2300,'big');[523,659,784,1047,1319].forEach((f,i)=>snd(f,.3,'triangle',.15,.1+i*.11));const my=won;setTimeout(()=>{if(won==my){burst(B.x+BWn*U/2,B.y+BHn*U/2,26);burst(B.x+BWn*U/2,B.y,14,1)}},1500);setTimeout(()=>won==my&&$('win').classList.add('on'),2600)}
 else if(!LV.guided&&!won&&!allMade()&&PS.every(p=>S.pos[p]))tip('Khách còn thiếu vị, lấy bánh ra gấp tiếp',2600)}
// chạm để xoay: bánh xoay theo chiều kim đồng hồ, trong hộp thì tìm chỗ gần nhất còn vừa
function turn(p){if(LV.guided)return S.pos[p]?0:nope(p);const c=S.cr[p],[w,h]=size(p),at=S.pos[p];if(w==h&&!c){return nope(p)}
 if(!at&&c&&(h>4||w>3)){nope(p);return tip('Gấp nhỏ lại rồi mới xoay được',1900)}
 save();if(c)S.cr[p]=spin(c);else S.rot[p]=1-(S.rot[p]||0);
 if(at){let b=null,bd=9;for(let r=0;r<BHn;r++)for(let k=0;k<BWn;k++)if(fits(p,k,r)){const d=Math.hypot(k-at[0],r-at[1]);if(d<bd)bd=d,b=[k,r]}if(!b){S=his.pop();nope(p);return tip('Trong hộp không đủ chỗ để xoay',1900)}S.pos[p]=b}
 ang[p]=c?-Math.PI/2:S.rot[p]?Math.PI/2:-Math.PI/2;snd(520,.07,'triangle',.14);popI={};refresh()}
const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
const nope=p=>{wig[p]=now+400;snd(200,.1,'triangle',.1);idle=now-500};
function pick(a,b){for(const pad of[0,16])for(const p of[...SD,...CR]){const v=V[p],[w,h]=size(p),q=S.pos[p]?0:pad;if(Math.abs(a-v.x)<=w*U/2+q&&Math.abs(b-v.y)<=h*U/2+q)return p}return null}
cv.addEventListener('pointerdown',e=>{if(D||won||(FO&&!FO.demo))return;e.preventDefault();const[a,b]=pt(e),p=pick(a,b);if(!p){if(fixed().some(([i,j])=>a>B.x+i*U&&a<B.x+(i+1)*U&&b>B.y+j*U&&b<B.y+(j+1)*U)){wig.jar=now+400;snd(200,.1,'triangle',.1);tip('Hũ mứt gắn chặt, xếp quanh nó nhé',1900)}return}
 FO=null;try{cv.setPointerCapture(e.pointerId)}catch(_){}const v=V[p],c=S.cr[p];D={p,id:e.pointerId,a,b,ox:v.x-a,oy:v.y-b,m:null,near:''};
 if(c&&!S.pos[p]&&c.sc==1){const[w,h]=size(p),z=U*.32;if(a<v.x-w*U/2+z)D.near+='L';if(a>v.x+w*U/2-z)D.near+='R';if(b<v.y-h*U/2+z)D.near+='T';if(b>v.y+h*U/2-z)D.near+='B'}});
cv.addEventListener('pointermove',e=>{if(!D||e.pointerId!=D.id)return;const[a,b]=pt(e),dx=a-D.a,dy=b-D.b,c=S.cr[D.p];
 if(!D.m){if(Math.hypot(dx,dy)<6)return;help=null;const s=Math.abs(dx)>Math.abs(dy)?(dx>0?'L':'R'):(dy>0?'T':'B'),n=c&&(s=='L'||s=='R'?c.w:c.h);
  if(c&&c.sc>1&&!c.n){D.m='fold';const z=D.a<V[D.p].x?-1:1;FO={p:D.p,big:1,s:z,th:0};D.r=Math.max(U*1.1,Math.abs(D.a-V[D.p].x))}
  else if(D.near.includes(s)&&can(c,s)){D.m='fold';FO={p:D.p,s,d:0,k:0,n}}
  else{if(c&&D.near.includes(s)){const b=[1,2].map(k=>fold(c,s,k)).find(r=>r&&/gion|que|da/.test(r.why));if(b&&!S.pos[D.p]&&!full(D.p,c)){const p=D.p;D=null;nope(p);refresh();tip(WHY[b.why],2200);return}}if(S.pos[D.p]){save();S.pos[D.p]=null;D.out=1}D.m='move'}}
 if(D.m=='fold'){const s=FO.s;if(FO.big)FO.th=Math.acos(Math.max(-1,Math.min(1,1+s*dx/D.r)));else{const m=s=='L'?dx:s=='R'?-dx:s=='T'?dy:-dy;FO.d=Math.max(0,Math.min(FO.n*U/2,m/2));FO.k=Math.min(FO.n>>1,Math.round(FO.d/U+.12))}}
 else{V[D.p].x=a+D.ox;V[D.p].y=b+D.oy}});
function up(e){if(!D||e.pointerId!=D.id)return;const d=D,go=e.type=='pointerup';idle=now;
 if(d.m=='fold'){D=null;const f=FO;f.auto=1;f.t=0;if(f.big){f.ok=go&&f.th>1.05;f.a=f.th;f.to=f.ok?Math.PI:0;f.ms=f.ok?80+110*(Math.PI-f.th):200;f.k=1;return}
  const r=go&&f.k?fold(S.cr[f.p],f.s,f.k):null;f.a=f.d;f.ok=!!r&&!r.cl.length;f.to=f.ok?f.k*U:0;f.ms=f.ok?160:240;if(r&&r.cl.length){snd(190,.2,'square',.05,0,110);tip(WHY[r.why],1700)}return}
 if(d.m=='move'){const c=go?cand():null;D=null;if(c&&c[2]){const o=d.out&&his[his.length-1].pos[d.p];if(o&&o[0]==c[0]&&o[1]==c[1])his.pop();put(d.p,c[0],c[1],d.out);return}
  if(c){snd(190,.15,'square',.05,0,120);const[w,h]=size(d.p);refresh();if(!LV.guided&&!help)tip(Math.min(w,h)>Math.min(BWn,BHn)||Math.max(w,h)>Math.max(BWn,BHn)?'Bánh còn to hơn hộp, gấp nhỏ lại đã':canPack([[d.p,w,h]],boxed(d.p))?'Chỗ này chưa vừa':'Hộp không còn chỗ vừa món này',1700);return}refresh();return}
 D=null;if(go)turn(d.p)}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const mkC=o=>{const c={it:{},da:{},gi:{},que:[],sc:1,n:0,...clone(o),sd:{}};for(let i=0;i<c.w;i++)for(let j=0;j<c.h;j++)c.sd[[i,j]]=0;return c};
function start(n){const nw=typeof n=='number';if(typeof n=='number')lvN=n;LV=LIST[lvN];ORD=LV.cust.flatMap(c=>c.o);CR=Object.keys(LV.cr);SD=Object.keys(LV.side);PS=[...CR,...SD];RE={};S={cr:{},pos:{},rot:{}};ang={};
 for(const p of PS)S.pos[p]=null;for(const p of CR){S.cr[p]=mkC(LV.cr[p]);NEED[p]=[];NEED[p]=kinds().filter(k=>reach(S.cr[p]).some(([a])=>vals(a).includes(k)))}
 his=[];won=0;lid=0;D=FO=null;FX=[];pop={};$('win').classList.remove('on');$('lb').className='lb';$('ps').classList.remove('on');clearTimeout(cuT);
 gone=[];seats=LV.cust.map((c,i)=>i).slice(0,2);people();$('wc').innerHTML=LV.cust.map(c=>CAT(2,c.t)).join('');
 $('lv').textContent=lvName(lvN);$('pv').disabled=!lvN;$('nx').disabled=lvN==LIST.length-1;menu(0);[...$('dd').children].forEach((e,i)=>e.classList.toggle('on',i==lvN));$('ag').textContent=lvN<LIST.length-1?'Level tiếp theo':'Chơi lại';layout();for(const p of PS)V[p]={...home(p)};refresh();
 const o=nw&&LV.intro;$('ob').classList.toggle('on',!!o);if(o){tip();obT=now;$('ot').textContent=OBS[o].n;$('od').textContent=OBS[o].t}}
// Hoàn tác và Gợi ý chưa có nút, giữ lại để gắn vào booster
function undo(){if(!his.length||D||won||(FO&&!FO.demo))return;S=his.pop();FO=null;FX=[];$('lb').className='lb';snd(500,.08,'triangle',.12,0,380);refresh()}
$('pa').onclick=()=>{menu(0);$('ps').classList.add('on')};$('pc').onclick=()=>{$('ps').classList.remove('on');idle=now};$('re').onclick=()=>start();$('ag').onclick=()=>start((lvN+1)%LIST.length==0?lvN:lvN+1);$('pv').onclick=()=>start(lvN-1);$('nx').onclick=()=>start(lvN+1);$('lv').onclick=()=>menu(!$('dd').classList.contains('on'));
function menu(o){const d=$('dd');d.classList.toggle('on',!!o);d.inert=!o;if(o){const e=d.children[lvN];d.scrollTop=e.offsetTop-d.clientHeight/2+23}}
const fillMenu=()=>{$('dd').innerHTML=LIST.map((l,i)=>`<button>${lvName(i)}${l.intro?`<img src="${SRC[l.intro]}" alt="">`:''}<span>${l.cust.map(c=>CAT(1,c.t)).join('')}</span></button>`).join('');[...$('dd').children].forEach((e,i)=>e.onclick=()=>start(i));};fillMenu();
G.addEventListener('pointerdown',e=>{if(!e.target.closest('.ls'))menu(0)});
$('snd').onclick=()=>{mute=!mute;$('snd').setAttribute('aria-checked',!mute);snd(620,.08,'triangle',.12)};
addEventListener('resize',()=>{layout();D=FO=null;for(const p of PS)V[p]={...home(p)}});
window.__g={undo,hint,get S(){return S},get U(){return U},get B(){return B},get HM(){return HM},get CR(){return CR},get step(){return step},get won(){return!!won},empty,can,get help(){return help},home,size,plan,fold,goals,reach,canPack,boxed,full,get PS(){return PS}};
window.__gh=()=>[GH,FO];
window.__lv=()=>LV;
start(0);requestAnimationFrame(loop);
if(host){addEventListener('message',e=>{const d=e.data;if(e.source!==host||!d||d.fold!==1)return;if('mute'in d){mute=!!d.mute;return}LIST=d.levels||LEVELS;NAMES=d.levels?d.names:null;fillMenu();start(d.at||0)});host.postMessage({fold:1,ready:1},'*')}
