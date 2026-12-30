/* Máy chủ "Người giữ đèn": phát game, nối người chơi, giữ bảng xếp hạng. Chạy: npm install && npm start */
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000,DATA=process.env.DATA_DIR||__dirname,FILE=path.join(DATA,'rank.json'),MAX=+process.env.MAX_PLAYERS||200;
const page=()=>fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('<script>','<script>window.NGD_WS=1</script><script>');
let html=page(),rank={};try{rank=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch{}
let dirty=false,said=false;
/* Không ghi được đĩa thì vẫn cho mọi người chơi tiếp, lần sau ghi lại */
const flush=()=>{if(!dirty)return;try{fs.mkdirSync(DATA,{recursive:true});fs.writeFileSync(FILE+'.tmp',JSON.stringify(rank));fs.renameSync(FILE+'.tmp',FILE);dirty=said=false}catch(e){if(!said){said=true;console.error('Chưa ghi được bảng xếp hạng vào '+FILE+': '+e.message)}}};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/'||u==='/index.html'){r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-cache','x-content-type-options':'nosniff'});r.end(html)}else if(u==='/health')r.end('ok');else{r.writeHead(404);r.end()}});
const wss=new WebSocketServer({server:srv,path:'/ws',maxPayload:4096}),P=new Map;let no=1;
const int=(v,b)=>Number.isFinite(+v)?Math.max(0,Math.min(b,Math.floor(+v))):0;
const board=me=>JSON.stringify({t:'b',l:Object.entries(rank).sort((a,b)=>b[1].l-a[1].l).slice(0,100).map(([k,v])=>k===me?{...v,me:1}:v)});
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
  else if(m.t==='p'&&m.p&&typeof m.p==='object'&&!Array.isArray(m.p)){c.p=m.p;c.ch=true}
  else if(m.t==='r'&&c.key&&m.r){const n=String(m.r.n??'').trim().slice(0,14);if(!n||!rank[c.key]&&Object.keys(rank).length>=5000)return;rank[c.key]={n,c:int(m.r.c,2),l:int(m.r.l,999),tw:int(m.r.tw,9999),dw:int(m.r.dw,1e6),dg:int(m.r.dg,2e4),h:String(m.r.h??'').trim().slice(0,14),hw:int(m.r.hw,1e6),hp:int(m.r.hp,1500)};dirty=true}});
 w.on('close',()=>{P.delete(c.id);const s=JSON.stringify({t:'x',id:c.id});P.forEach(a=>send(a.w,s))})});
/* 10 lần mỗi giây, chỉ gửi người vừa đổi trạng thái */
setInterval(()=>{const l=[...P.values()].filter(a=>a.ch).map(a=>(a.ch=false,[a.id,a.p,a.u]));if(l.length){const s=JSON.stringify({t:'u',l});P.forEach(a=>send(a.w,s))}},100);
setInterval(()=>P.forEach(a=>{if(!a.live)return a.w.terminate();a.live=false;a.w.ping()}),30000);
let lb='';setInterval(()=>{flush();const s=JSON.stringify(rank);if(s!==lb){lb=s;P.forEach(a=>send(a.w,board(a.key)))}},+process.env.RANK_MS||10000);
for(const s of['SIGINT','SIGTERM'])process.on(s,()=>{flush();process.exit(0)});
srv.listen(PORT,()=>{console.log('Người giữ đèn đang chạy ở http://localhost:'+PORT);
  try{for(const l of Object.values(require('os').networkInterfaces()))for(const a of l||[])if(a.family==='IPv4'&&!a.internal)console.log('Bạn bè cùng Wi-Fi mở: http://'+a.address+':'+PORT)}catch{}});
