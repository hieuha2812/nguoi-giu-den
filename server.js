/* Máy chủ "Người giữ đèn": phát game, nối người chơi, giữ bảng xếp hạng. Chạy: npm install && npm start */
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000,DATA=process.env.DATA_DIR||__dirname,FILE=path.join(DATA,'rank.json'),MAX=+process.env.MAX_PLAYERS||200;
const page=()=>fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('<script>','<script>window.NGD_WS=1</script><script>');
let html=page(),rank={};try{rank=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch{}
let dirty=false,said=false;
/* Không ghi được đĩa thì vẫn cho mọi người chơi tiếp, lần sau ghi lại */
const flush=()=>{if(!dirty)return;try{fs.mkdirSync(DATA,{recursive:true});fs.writeFileSync(FILE+'.tmp',JSON.stringify(rank));fs.renameSync(FILE+'.tmp',FILE);dirty=said=false}catch(e){if(!said){said=true;console.error('Chưa ghi được bảng xếp hạng vào '+FILE+': '+e.message)}}};
/* ---------- PHƯỜNG (bang hội) VÀ CHỢ KÝ GỬI ----------
   Lưu ở online.json. Đĩa bị xóa khi khởi động lại thì phường dựng lại từ bản chép của thành viên, món ký gửi rao lại từ bản lưu của người bán. */
const OF=path.join(DATA,'online.json'),PHM=30,DAY=864e5;let G={},M={},DN={},BY={},od=false,osaid=false;
try{const o=JSON.parse(fs.readFileSync(OF,'utf8'));G=o.G||{};M=o.M||{};DN=o.DN||{};BY=o.BY||{}}catch{}
const oflush=()=>{const t=Date.now();for(const k in M)if(t-M[k].t>3*DAY){DN[k]={s:0,t};delete M[k];od=true}for(const D of[DN,BY])for(const k in D)if(t-D[k].t>14*DAY){delete D[k];od=true}if(!od)return;od=false;try{fs.mkdirSync(DATA,{recursive:true});fs.writeFileSync(OF+'.tmp',JSON.stringify({G,M,DN,BY}));fs.renameSync(OF+'.tmp',OF);osaid=false}catch(e){if(!osaid){osaid=true;console.error('Chưa ghi được phường và chợ:',e.message)}}};
const txt=(v,n)=>String(v??'').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,'').replace(/\s+/g,' ').trim().slice(0,n),vn=t=>new Date(t+252e5),dayOf=t=>vn(t).toISOString().slice(0,10),wkOf=t=>Math.floor((t+252e5+3*DAY)/(7*DAY));
const GI=new Map;for(const k in G)for(const u in G[k].m)GI.set(u,k);
const conn=u=>[...P.values()].filter(a=>a.u===u),gsend=(id,o)=>{const s=JSON.stringify(o);if(G[id])P.forEach(a=>{if(a.u&&GI.get(a.u)===id)send(a.w,s)})};
const wkFix=g=>{const w=wkOf(Date.now());if(g.w!==w){g.w=w;g.k=0;for(const a of Object.values(g.m))a.k=0}const d=dayOf(Date.now());if(!g.bo||g.bo.d!==d)g.bo={d,k:Math.floor(Math.random()*6),x:0,m:Math.max(150,Math.min(30,Object.keys(g.m).length)*110),a:{}}},gview=(id,u)=>{const g=G[id];if(!g)return null;wkFix(g);return{id,n:g.n,x:g.x,k:g.k,w:g.w,v:g.v,b:g.b,bo:{...g.bo,a:Object.entries(g.bo.a)},m:Object.entries(g.m).map(([q,a])=>[q,a.n,a.l,a.c,a.k,conn(q).length?1:0]),q:g.b===u?Object.entries(g.q).map(([q,a])=>[q,a.n,a.l]):[]}};
const gtell=id=>{P.forEach(a=>{if(a.u&&GI.get(a.u)===id)send(a.w,JSON.stringify({t:'g',g:gview(id,a.u)}))})},gerr=(c,s)=>send(c.w,JSON.stringify({t:'ge',s}));
const gOut=(id,u)=>{const g=G[id];delete g.m[u];GI.delete(u);g.v++;od=true;const l=Object.entries(g.m);if(!l.length)delete G[id];else if(g.b===u)g.b=l.sort((a,b)=>b[1].c-a[1].c)[0][0];gtell(id)};
const gOp=(c,m)=>{const u=c.u,id=GI.get(u),g=id&&G[id],nm=txt(c.p?.n,14)||'Người lạ',lv=int(c.p?.l,999),o=m.o,t=Date.now();if(!u)return;
 if(g){const a=g.m[u];if(c.p&&(a.n!==nm||a.l!==lv)){a.n=nm;a.l=lv}wkFix(g)}
 if(o==='me')return send(c.w,JSON.stringify({t:'g',g:g?gview(id,u):null,no:!g&&!!G[m.id]?1:0}));
 if(o==='list')return send(c.w,JSON.stringify({t:'gl',l:Object.entries(G).sort((a,b)=>b[1].x-a[1].x).slice(0,40).map(([k,q])=>[k,q.n,q.x,Object.keys(q.m).length,q.m[q.b]?.n||'',q.q[u]?1:0])}));
 if(o==='new'){const n=txt(m.n,18);if(g)return gerr(c,'Bạn đang ở trong một phường rồi');if(n.length<2)return gerr(c,'Tên phường cần ít nhất 2 chữ');if(Object.keys(G).length>=500)return gerr(c,'Đã hết chỗ lập phường mới');if(Object.values(G).some(q=>q.n.toLowerCase()===n.toLowerCase()))return gerr(c,'Tên này đã có phường dùng');const k=crypto.randomBytes(6).toString('hex');G[k]={n,x:0,k:0,w:wkOf(t),v:1,b:u,m:{[u]:{n:nm,l:lv,c:0,k:0}},q:{}};GI.set(u,k);od=true;return gtell(k)}
 if(o==='back'){/* máy chủ vừa mất dữ liệu: dựng lại từ bản chép mới nhất của thành viên */const s=m.s;if(g||!s||typeof s!=='object'||!/^[0-9a-f]{12}$/.test(s.id)||!Array.isArray(s.m))return;const old=G[s.id];if(old&&(!old.re||int(s.v,1e9)<=old.v))return;const mm={};for(const a of s.m.slice(0,PHM))if(Array.isArray(a)&&/^[0-9a-f]{8,64}$/.test(a[0])&&(!GI.has(a[0])||GI.get(a[0])===s.id))mm[a[0]]={n:txt(a[1],14)||'Người lạ',l:int(a[2],999),c:int(a[3],1e7),k:int(a[4],1e6)};const n=txt(s.n,18);if(!mm[u]||n.length<2||!old&&Object.keys(G).length>=500)return;G[s.id]={n,x:int(s.x,1e7),k:int(s.k,1e7),w:int(s.w,1e6),v:int(s.v,1e9),b:mm[s.b]?s.b:u,m:mm,q:old?.q||{},re:1,bo:(q=>q&&q.d===dayOf(t)?{d:q.d,k:int(q.k,5),x:int(q.x,4000),m:Math.max(150,int(q.m,4000)),a:Object.fromEntries((Array.isArray(q.a)?q.a:[]).filter(e=>Array.isArray(e)&&mm[e[0]]&&Array.isArray(e[1])).map(e=>[e[0],[int(e[1][0],300),int(e[1][1],3),e[1][2]?1:0]]))}:null)(s.bo)};for(const q in mm)GI.set(q,s.id);od=true;return gtell(s.id)}
 if(o==='ask'){const q=G[m.id];if(g||!q)return gerr(c,g?'Bạn đang ở trong một phường rồi':'Phường này không còn');if(Object.keys(q.m).length>=PHM)return gerr(c,'Phường đã đủ '+PHM+' người');if(Object.keys(q.q).length>=20)return gerr(c,'Phường đang có quá nhiều đơn');q.q[u]={n:nm,l:lv};od=true;send(c.w,JSON.stringify({t:'gk',s:'Đã gửi đơn vào phường '+q.n}));return gtell(m.id)}
 if(!g)return;const boss=g.b===u,w=String(m.u||'');
 if(o==='ok'&&boss&&g.q[w]){const a=g.q[w];delete g.q[w];if(GI.has(w))gerr(c,a.n+' đã vào phường khác');else if(Object.keys(g.m).length>=PHM)gerr(c,'Phường đã đủ người');else{g.m[w]={n:a.n,l:a.l,c:0,k:0};GI.set(w,id);g.v++;gsend(id,{t:'gs',n:'Phường',s:a.n+' vừa vào phường'})}od=true;return gtell(id)}
 if(o==='no'&&boss&&g.q[w]){delete g.q[w];od=true;return gtell(id)}
 if(o==='kick'&&boss&&w!==u&&g.m[w]){const n=g.m[w].n;gOut(id,w);conn(w).forEach(a=>send(a.w,JSON.stringify({t:'g',g:null,no:1})));return gsend(id,{t:'gs',n:'Phường',s:n+' đã rời phường'})}
 if(o==='boss'&&boss&&w!==u&&g.m[w]){g.b=w;g.v++;od=true;return gtell(id)}
 if(o==='out'){gOut(id,u);return send(c.w,JSON.stringify({t:'g',g:null,no:1}))}
 if(o==='say'){const s=txt(m.s,80);if(s&&t-(c.gt||0)>700){c.gt=t;gsend(id,{t:'gs',n:nm,s,u})}return}
 const a=g.m[u],d=dayOf(t);
 /* trùm phường: mỗi ngày một con, mỗi người ba lượt, góp từ 20 điểm thì có thưởng */
 if(o==='bh'){const e=g.bo.a[u]||(g.bo.a[u]=[0,0,0]);if(e[1]>=3)return gerr(c,'Hôm nay bạn hết lượt đánh trùm phường');if(t-(c.bt||0)<8e3)return;c.bt=t;const v=Math.max(1,int(m.v,100)),x0=g.bo.x;e[0]+=v;e[1]++;g.bo.x=Math.min(g.bo.m,g.bo.x+v);g.v++;od=true;if(x0<g.bo.m&&g.bo.x>=g.bo.m)gsend(id,{t:'gs',n:'Phường',s:'Trùm phường đã gục! Ai góp sức vào nhận thưởng nhé'});return gtell(id)}
 if(o==='bw'){const e=g.bo.a[u];if(!e||e[2]||e[0]<20||g.bo.x<g.bo.m)return;e[2]=1;g.v++;od=true;send(c.w,JSON.stringify({t:'gb'}));return gtell(id)}
 if(o==='give'){if(a.d!==d){a.d=d;a.g=0}const v=Math.min(int(m.v,50),50-(a.g||0));if(v<1)return gerr(c,'Hôm nay bạn góp đủ rồi');a.g=(a.g||0)+v;a.c+=v;g.x=Math.min(1e7,g.x+v);g.v++;od=true;send(c.w,JSON.stringify({t:'gv',v,g:a.g}));return gtell(id)}
 if(o==='kill'){const v=int(m.v,120);if(!v||t-(c.kt||0)<12e3)return;c.kt=t;a.k+=v;g.k+=v;g.x=Math.min(1e7,g.x+v/50);od=true;return gtell(id)}};
/* món đồ: chỉ nhận đúng dạng số */
const itemOf=i=>i&&typeof i==='object'?{s:int(i.s,7),r:int(i.r,5),l:Math.max(1,int(i.l,999)),p:int(i.p,10),k:0,b:Number.isInteger(i.b)?Math.max(-1,Math.min(99,i.b)):-1,...(int(i.L,7)?{L:int(i.L,7)}:{}),o:(Array.isArray(i.o)?i.o:[]).slice(0,8).filter(Array.isArray).map(q=>[int(q[0],99),int(q[1],100)])}:null,CID=/^[a-z0-9]{12,20}$/;
const mOp=(c,m)=>{const u=c.u,t=Date.now(),id=String(m.c||''),st=(k,s,p=0)=>send(c.w,JSON.stringify({t:'ms',c:k,s,p}));if(!u)return;
 if(m.o==='list'){if(t-(c.mt||0)<700)return;c.mt=t;return send(c.w,JSON.stringify({t:'ml',l:Object.entries(M).sort((a,b)=>b[1].t-a[1].t).slice(0,150).map(([k,q])=>[q.i,q.n,q.it,q.p,q.u===u?1:0])}))}
 if(m.o==='put'){if(!CID.test(id))return;if(DN[id])return st(id,DN[id].s?2:0,DN[id].p);if(M[id]){M[id].u=u;return st(id,1)}const it=itemOf(m.i),p=int(m.p,999999999);if(!it||p<1||Object.keys(M).length>=3000||Object.values(M).filter(q=>q.u===u).length>=8)return st(id,0);M[id]={i:crypto.randomBytes(5).toString('hex'),u,n:txt(c.p?.n,14)||'Người lạ',it,p,t};od=true;return st(id,1)}
 if(m.o==='off'){if(!CID.test(id))return;if(M[id]){delete M[id];DN[id]={s:0,t};od=true}return DN[id]?st(id,DN[id].s?2:0,DN[id].p):st(id,0)}
 if(m.o==='buy'||m.o==='chk'){const b=String(m.b||'');if(!CID.test(b))return;const got=()=>send(c.w,JSON.stringify({t:'mb',b,i:BY[b]?.i||null,p:BY[b]?.p||0,e:m.e}));if(BY[b]||m.o==='chk')return got();const e=Object.entries(M).find(q=>q[1].i===m.i);if(!e||e[1].p!==m.p||e[1].u===u)return send(c.w,JSON.stringify({t:'mb',b,i:null,p:0,s:e&&e[1].u===u?'Đây là món của bạn':'Món này vừa có người mua hoặc đã rút'}));const q=e[1],pay=Math.floor(q.p*.95);delete M[e[0]];DN[e[0]]={s:1,p:pay,t};BY[b]={i:q.it,p:q.p,t};od=true;got();conn(q.u).forEach(a=>send(a.w,JSON.stringify({t:'ms',c:e[0],s:2,p:pay})))}};
/* ---------- ĐẠI HỘI ĐÈN: nửa giờ một giải 16 người, thiếu thì máy thêm võ sĩ ---------- */
const DHT=+process.env.DH_MS||18e5,DHB=['Lửa Rơm','Sương Mai','Trống Đồng','Cá Lóc','Bến Vắng','Mưa Rào','Gạch Non','Tre Ngà','Ông Địa','Cánh Diều','Nón Lá','Trăng Non','Sấm Đêm','Bè Trôi','Chuồn Kim','Khói Bếp'];let dhS=Math.floor(Date.now()/DHT),DR={},DL=null,DP={};
const dhView=u=>({t:'dh',e:(dhS+1)*DHT-Date.now(),n:Object.keys(DR).length,r:DR[u]?1:0,p:DP[u]??-1,l:DL&&{s:DL.s,f:DL.f,r:DL.r,i:DL.u.indexOf(u)}});
const dhRun=()=>{const E=Object.entries(DR).slice(0,16),L=E.map(q=>q[1][2]).sort((a,b)=>a-b),mid=L[L.length>>1]||50,F=E.map(([u,f])=>({u,f})),nm=[...DHB].sort(()=>Math.random()-.5);while(F.length<16)F.push({u:'',f:[nm.pop(),Math.floor(Math.random()*6),Math.max(1,mid+Math.floor(Math.random()*21)-10),'',82+Math.floor(Math.random()*32),1]});F.sort(()=>Math.random()-.5);const R=[];let c=F.map((_,i)=>i);while(c.length>1){const w=[];for(let i=0;i<c.length;i+=2){const a=F[c[i]].f[4]**4,b=F[c[i+1]].f[4]**4;w.push(Math.random()<a/(a+b)?c[i]:c[i+1])}R.push(w);c=w}
 DL={s:dhS,f:F.map(q=>q.f),u:F.map(q=>q.u),r:R};DR={};for(let i=0;i<16;i++){const u=F[i].u;if(!u)continue;DP[u]=Math.max(DP[u]??0,R.filter(w=>w.includes(i)).length);conn(u).forEach(a=>send(a.w,JSON.stringify({...dhView(u),z:1})))}const k=F[c[0]];P.forEach(a=>a.u&&send(a.w,JSON.stringify({t:'dn',s:k.f[0],b:k.u?0:1})))};
setInterval(()=>{const n=Math.floor(Date.now()/DHT);if(n!==dhS){if(Object.keys(DR).length)dhRun();dhS=n}},1000);
const dOp=(c,m)=>{const u=c.u;if(!u)return;const t=Date.now();if(m.o==='in'){if(!DR[u]&&Object.keys(DR).length>=16)return gerr(c,'Giải này đủ 16 người rồi, chờ giải sau nhé');const g=String(m.g||'');DR[u]=[txt(c.p?.n,14)||'Người lạ',int(m.c,5),Math.max(1,int(m.l,999)),/^[0-9a-zA-X-]{8}$/.test(g)?g:'',Math.max(70,int(m.q,140)),0]}else if(m.o==='out')delete DR[u];else if(m.o==='cl'){if(DP[u]===undefined)return;const w=DP[u];delete DP[u];send(c.w,JSON.stringify({t:'dg',w}))}else if(t-(c.dt||0)<400)return;c.dt=t;send(c.w,JSON.stringify(dhView(u)))};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/'||u==='/index.html'){r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-cache','x-content-type-options':'nosniff'});r.end(html)}else if(u==='/health')r.end('ok');else{r.writeHead(404);r.end()}});
const wss=new WebSocketServer({server:srv,path:'/ws',maxPayload:12288}),P=new Map;let no=1;
const int=(v,b)=>Number.isFinite(+v)?Math.max(0,Math.min(b,Math.floor(+v))):0;
const board=me=>JSON.stringify({t:'b',l:(E=>{const q=k=>E.filter(e=>e[1][k]>0).sort((a,b)=>b[1][k]-a[1][k]).slice(0,20);return[...new Set([...E.sort((a,b)=>b[1].l-a[1].l).slice(0,100),...q('ck'),...q('vd')])]})(Object.entries(rank)).map(([k,v])=>k===me?{...v,me:1}:v)});
const send=(w,s)=>{if(w.readyState===1&&w.bufferedAmount<262144)w.send(s)};
wss.on('connection',(w,q)=>{
 const o=q.headers.origin;try{if(o&&new URL(o).host!==q.headers.host)return w.close(1008)}catch{return w.close(1008)}
 if(P.size>=MAX)return w.close(1013);
 const c={id:String(no++).padStart(8,'0'),w,p:null,ch:false,key:'',n:0,t:Date.now(),live:true};P.set(c.id,c);
 send(w,JSON.stringify({t:'me',id:c.id}));send(w,JSON.stringify({t:'u',l:[...P.values()].filter(a=>a.p).map(a=>[a.id,a.p,a.u])}));
 w.on('pong',()=>c.live=true);w.on('error',()=>{});
 w.on('message',d=>{const t=Date.now();if(t-c.t>1000){c.t=t;c.n=0}if(++c.n>40)return c.n>400&&w.terminate();
  let m;try{m=JSON.parse(d)}catch{return}if(!m||typeof m!=='object')return;
  if(m.t==='hi'&&!c.key&&/^[0-9a-f]{32}$/.test(m.k)){c.key=crypto.createHash('sha256').update(m.k).digest('hex').slice(0,24);/* mã công khai để kết bạn, không suy ngược ra khóa */c.u=crypto.createHash('sha256').update('ban'+c.key).digest('hex').slice(0,16);send(w,JSON.stringify({t:'me',id:c.id,u:c.u}));send(w,board(c.key))}
  else if(m.t==='g')gOp(c,m);else if(m.t==='m')mOp(c,m);else if(m.t==='d')dOp(c,m);
  else if(m.t==='p'&&m.p&&typeof m.p==='object'&&!Array.isArray(m.p)){c.p=m.p;c.ch=true}
  else if(m.t==='r'&&c.key&&m.r){const n=String(m.r.n??'').trim().slice(0,14);if(!n||!rank[c.key]&&Object.keys(rank).length>=5000)return;rank[c.key]={n,c:int(m.r.c,5),l:int(m.r.l,999),tw:int(m.r.tw,9999),dw:int(m.r.dw,1e6),dg:int(m.r.dg,2e4),h:String(m.r.h??'').trim().slice(0,14),hw:int(m.r.hw,1e6),hp:int(m.r.hp,1500),ck:int(m.r.ck,1e6),vd:int(m.r.vd,99999)};dirty=true}});
 w.on('close',()=>{P.delete(c.id);if(c.u&&GI.has(c.u))gtell(GI.get(c.u));const s=JSON.stringify({t:'x',id:c.id});P.forEach(a=>send(a.w,s))})});
/* 10 lần mỗi giây, chỉ gửi người vừa đổi trạng thái */
setInterval(()=>{const l=[...P.values()].filter(a=>a.ch).map(a=>(a.ch=false,[a.id,a.p,a.u]));if(l.length){const s=JSON.stringify({t:'u',l});P.forEach(a=>send(a.w,s))}},100);
setInterval(()=>P.forEach(a=>{if(!a.live)return a.w.terminate();a.live=false;a.w.ping()}),30000);
let lb='';setInterval(()=>{flush();oflush();const s=JSON.stringify(rank);if(s!==lb){lb=s;P.forEach(a=>send(a.w,board(a.key)))}},+process.env.RANK_MS||10000);
for(const s of['SIGINT','SIGTERM'])process.on(s,()=>{flush();oflush();process.exit(0)});
srv.listen(PORT,()=>{console.log('Người giữ đèn đang chạy ở http://localhost:'+PORT);
  try{for(const l of Object.values(require('os').networkInterfaces()))for(const a of l||[])if(a.family==='IPv4'&&!a.internal)console.log('Bạn bè cùng Wi-Fi mở: http://'+a.address+':'+PORT)}catch{}});
