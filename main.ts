import fs from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/yg;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)],fl=Math.floor;
let m;
function parse(src){
 const ts=[...src.matchAll(TOK)];let i=0;
 const op=v=>ts[i]?.[5]===v;
 const bin=(n,o)=>()=>{let a=n();while(o.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];return a};
 const prim=()=>{
  const t=ts[i++];
  if(t[1])return['l',+t[1]];
  if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])],p===q]}
  if(t[4]){const w=t[4].toUpperCase(),a=[];
   if(!op('('))return['m',w];
   for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
  const e=cmp();i++;return e};
 const pct=()=>{let a=op('-')||op('+')?['n',ts[i++][5],pct()]:prim();for(;op('%');i++)a=['p',a];return a};
 const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
 return cmp();
}
const EP=Date.UTC(1899,11,30);
const[V,D,R,N,U,M,C]=['#VALUE!','#DIV/0!','#REF!','#N/A','#NUM!','#NAME?','#CIRC!'].map(e=>({e}));
const E=v=>v&&typeof v.e=='string',fin=x=>isFinite(x)?x:U;
const Q=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toNum=v=>typeof v=='number'||v==null?v||0:E(v)?v:typeof v=='boolean'?+v:(m=Q.exec(v))?m[2]?m[1]/100:+m[1]:V;
const numT=n=>''+n.toPrecision(15)*1;
const toTxt=v=>typeof v=='number'?numT(v):typeof v=='string'||E(v)?v:v==null?'':v?'TRUE':'FALSE';
const toBol=v=>typeof v=='string'?{TRUE:true,FALSE:false}[v.toUpperCase()]??V:typeof v=='boolean'?v:E(v)?v:v==null?false:!!v;
const rk=v=>+(typeof v=='string')+2*(typeof v=='boolean');
const z=(v,o)=>v??(typeof o=='number'?0:typeof o=='string'?'':false);
const ord=(a,b)=>{
 a=z(a,b);b=z(b,a);
 const q=rk(a)-rk(b);
 if(q)return q<0?-1:1;
 if(rk(a)===1)a=a.toLowerCase(),b=b.toLowerCase();
 return(a>b)-(a<b);
};
const same=(a,b)=>a!=null&&b!=null&&!E(a)&&!E(b)&&rk(a)===rk(b);
function workbook(text){
 const cells=new Map(),order=[];
 for(const line of text.split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref};
  if(s[0]==='='){x.a=parse(s.slice(1));order.push(x)}
  else x.v=s[0]==="'"?s.slice(1):{TRUE:true,FALSE:false}[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);
  cells.set(r*32+c,x);
 }
 const Fs=[...cells.values()].filter(x=>x.a),deps=new Map(),sing=[],rect=[];
 const walk=n=>{const k=n[0];
  if(k==='g')(n[2]?sing:rect).push(n[1]);
  else for(const a of k==='b'?[n[2],n[3]]:k==='f'?n[2]:k==='n'||k==='p'?[n[2-(k==='p')]]:[])walk(a);
 };
 for(const f of Fs){
  sing.length=rect.length=0;walk(f.a);
  const o=new Set();
  for(const s of sing){const g=cells.get(s[1]*32+s[0]);if(g&&g.a)o.add(g)}
  for(const q of rect)for(const g of Fs)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])o.add(g);
  deps.set(f,[...o]);
 }
 const circ=new Set();
 const cyc=(f,v,s)=>deps.get(v).some(w=>w===f||!s.has(w)&&s.add(w)&&cyc(f,w,s));
 for(const f of Fs)if(cyc(f,f,new Set([f])))circ.add(f);
 const res=v=>v===null?0:v??V;
 const get=(c,r)=>{
  const x=cells.get(r*32+c);
  if(!x)return null;
  if(!x.a)return x.v;
  if(circ.has(x))return C;
  if(x.v==null)x.v=res(ev(x.a));
  return x.v;
 };
 const rectOf=n=>n[0]==='g'?n[1]:null;
 const all=q=>{const o=[];for(let r=q[1],c;r<=q[3];r++)for(c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
 const nums=a=>{const o=[];for(const n of a){const q=rectOf(n);if(q)for(const v of all(q)){if(E(v))return v;typeof v=='number'&&o.push(v)}else{const v=toNum(ev(n));if(E(v))return v;o.push(v)}}return o};
 const look=(v,l,t)=>{let f=-1,k=0;for(;k<l.length;k++){const x=l[k];if(!same(x,v))continue;const o=ord(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
 const cnt=(a,l,h)=>a.length>=l&&a.length<=h;
 const W=n=>(m=toNum(ev(n)),E(m)?m:Math.trunc(m));
 const G=(a,f)=>(m=nums(a),E(m)?m:f(m));
 function side(a,l){if(!cnt(a,1,2))return V;const t=toTxt(ev(a[0]));if(E(t))return t;const n=a[1]?W(a[1]):1;if(E(n))return n;if(n<0)return V;return l?t.slice(0,n):n===0?'':t.slice(-n)}
 function part(a,k){if(!cnt(a,1,1))return V;let n=toNum(ev(a[0]));if(E(n))return n;if((n=fl(n))<61||n>2958465)return U;return+new Date(EP+n*864e5).toISOString().split(/[-T]/)[k]}
 const F={
  SUM:a=>G(a,x=>fin(x.reduce((s,v)=>s+v,0))),
  AVERAGE:a=>G(a,x=>x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):D),
  MIN:a=>G(a,x=>x.reduce((m,v)=>v<m?v:m,x[0]??0)),
  MAX:a=>G(a,x=>x.reduce((m,v)=>v>m?v:m,x[0]??0)),
  COUNT:a=>{let n=0;for(const q of a){const r=rectOf(q);if(r){for(const v of all(r))n+=typeof v=='number'}else{const v=ev(q);n+=v===+v||typeof v=='boolean'||(typeof v=='string'&&!E(toNum(v)))}}return n},
  IF:a=>{if(!cnt(a,2,3))return V;const c=toBol(ev(a[0]));return E(c)?c:c?ev(a[1]):a[2]?ev(a[2]):false},
  VLOOKUP:a=>{if(!cnt(a,3,4))return V;const v=ev(a[0]);if(E(v))return v;if(v==null)return N;const q=rectOf(a[1]);if(!q)return V;const col=W(a[2]);if(E(col))return col;const ap=a[3]?toBol(ev(a[3])):true;if(E(ap))return ap;if(col<1)return V;if(col>q[2]-q[0]+1)return R;const k=look(v,all([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?N:get(q[0]+col-1,q[1]+k)},
  INDEX:a=>{if(!cnt(a,2,3))return V;const q=rectOf(a[0]);if(!q)return V;let row=W(a[1]);if(E(row))return row;let col=a[2]?W(a[2]):1;if(E(col))return col;if(a.length<3&&q[1]===q[3]&&q[2]>q[0]){col=row;row=1}if(row<1||col<1)return V;if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return R;return get(q[0]+col-1,q[1]+row-1)},
  MATCH:a=>{if(!cnt(a,2,3))return V;const v=ev(a[0]);if(E(v))return v;if(v==null)return N;const q=rectOf(a[1]);if(!q)return V;let t=a[2]?W(a[2]):1;if(E(t))return t;t=Math.sign(t);if(q[1]!==q[3]&&q[0]!==q[2])return N;const k=look(v,all(q),t);return k<0?N:k+1},
  CONCAT:a=>{let s='';for(const n of a){const q=rectOf(n);for(const v of q?all(q):[ev(n)]){const t=toTxt(v);if(E(t))return t;s+=t}}return s},
  LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
  LEN:a=>{if(!cnt(a,1,1))return V;const t=toTxt(ev(a[0]));return E(t)?t:t.length},
  DATE:a=>{if(!cnt(a,3,3))return V;const p=a.map(W);if(p.some(E))return p.find(E);if(p[0]<1900||p[0]>9999)return U;const mo=p[0]*12+p[1]-1,yy=fl(mo/12),d=new Date(0);d.setUTCFullYear(yy,mo-yy*12);const s=(d.getTime()-EP)/864e5+p[2]-1;return s<61||s>2958465||s!==s?U:s},
  YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
 };
 function ev(n){
  const k=n[0];
  if(k==='l')return n[1];
  if(k==='g')return n[2]?get(n[1][0],n[1][1]):V;
  if(k==='m')return{TRUE:true,FALSE:false}[n[1]]??M;
  if(k==='n'){const v=ev(n[2]);return n[1]==='+'?v:(m=toNum(v),E(m)?m:-m)}
  if(k==='p')return(m=toNum(ev(n[1])),E(m)?m:m/100);
  if(k==='f')return(F[n[1]]||(()=>M))(n[2]);
  return bin(n[1],ev(n[2]),ev(n[3]));
 }
 function bin(op,a,b){
  if(op==='&'){const s=toTxt(a);return E(s)?s:(m=toTxt(b),E(m)?m:s+m)}
  if(op[1]||op==='='||op==='<'||op==='>'){
   if(E(a))return a;if(E(b))return b;const o=ord(a,b);
   return o===0?op[1]==='='||op==='=':o<0?op[0]==='<':op[0]==='>'||op[1]==='>'}
  const x=toNum(a);if(E(x))return x;const y=toNum(b);if(E(y))return y;
  if(op==='^'){
   if(x===0)return y===0?U:y<0?D:0;
   const p=Math.pow(x,y);
   return p!==p?U:fin(p);
  }
  return op==='/'&&y===0?D:fin(op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:x/y);
 }
 const fmt=v=>v==null?'0':typeof v=='number'?''+(v||0):typeof v=='string'?JSON.stringify(v):E(v)?v.e:v?'TRUE':'FALSE';
 return order.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I).sort()){
 const o=O+'/'+id;
 fs.mkdirSync(o,{recursive:true});
 fs.writeFileSync(o+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
