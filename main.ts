import*as fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const E=s=>{throw{e:s}},D='#DIV/0!',V='#VALUE!',R='#REF!',N='#NAME?',A='#N/A',U='#NUM!',G='#CIRC!';
const M=Math,B0=Date.UTC(1899,11,30);
const NR=/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?%?$/i;
const AC={IF:'23',VLOOKUP:'34',INDEX:'23',MATCH:'23',LEFT:'12',RIGHT:'12',LEN:'11',DATE:'33',YEAR:'11',MONTH:'11',DAY:'11'};
const isE=v=>v&&typeof v=='object';
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const bl=(x,y)=>x===undefined?({number:0,string:''})[typeof y]??false:x;
const toNum=v=>{if(typeof v!='string')return v===true?1:+v||0;let t=v.trim();if(!NR.test(t))E(V);return+t.replace(/%$/,'')*(t.at(-1)=='%'?.01:1);};
const toTxt=v=>typeof v=='string'?v:v==null?'':v===true?'TRUE':v===false?'FALSE':''+ +v.toPrecision(15);
const toBool=v=>typeof v=='boolean'?v:typeof v=='number'?v!==0:v==null?false:(v=v.toLowerCase())=='true'?true:v=='false'?false:E(V);
const toInt=v=>M.trunc(toNum(v));
let C,F,cyc,memo,S,j,Q;
const LV=[['<=','>=','<>','=','<','>'],['&'],['+','-'],['*','/'],['^']];
const Z=()=>S.slice(j);
function ws(){while(S[j]==' ')j++;}
function P(l){let x=l<4?P(l+1):W(),o;while(o=(ws(),LV[l].find(o=>S.startsWith(o,j)))){j+=o.length;x=['o',o,x,l<4?P(l+1):W()];}return x;}
function W(){ws();if('-+'.includes(S[j])){let o=S[j++];return['u',o,W()];}let x=Pr();while((ws(),S[j]=='%')){j++;x=['p',x];}return x;}
function RF(){ws();let m=/^\$?([A-Za-z])\$?(\d+)/.exec(Z());if(!m)return null;j+=m[0].length;return['r',(m[1].charCodeAt(0)&31)-1,+m[2]];}
function Pr(){
ws();
let c=S[j],m;
if(c=='"'){m=/^"((?:""|[^"])*)"/.exec(Z());j+=m[0].length;return['s',m[1].replace(/""/g,'"')];}
if(c>='0'&&c<='9'){m=/^\d+(\.\d+)?/.exec(Z());j+=m[0].length;return['n',+m[0]];}
if(c=='('){j++;let x=P(0);ws();j+=S[j]==')';return x;}
let r=RF();
if(r){ws();if(S[j]==':'){j++;let u=RF();let g=['g',M.min(r[1],u[1]),M.min(r[2],u[2]),M.max(r[1],u[1]),M.max(r[2],u[2])];Q.push(g);return g;}Q.push(r);return r;}
m=/^[A-Za-z]+/.exec(Z());
if(m){let w=m[0].toUpperCase();j+=m[0].length;
if(w=='TRUE'||w=='FALSE')return['b',w=='TRUE'];
ws();
if(S[j]=='('){j++;let a=[];for(;;){ws();if(S[j]==')')break;a.length&&j++;a.push(P(0));}j++;return['c',w,a];}
return['N'];}
j++;return['N'];
}
function cmp(a,b){
a=bl(a,b);b=bl(b,a);
let x=rk(a),y=rk(b);
if(x!=y)return x<y?-1:1;
if(x==1){a=a.toLowerCase();b=b.toLowerCase();}
return a<b?-1:a>b?1:0;
}
function lookup(v,cs,ty){
let t=rk(v),best=-1;
for(let i=0;i<cs.length;i++){let c=cs[i];if(c===undefined||isE(c)||rk(c)!=t)continue;let d=cmp(c,v);
if(ty==0&&d==0)return i;
if(ty){if(d*ty>0)break;best=i;}}
return ty==0?-1:best;
}
function cellVal(c,r){let k=r*26+c,cl=C[k];return!cl?undefined:cl.f?evalCell(k):cl.v;}
function evalCell(k){if(k in memo)return memo[k];let v;try{v=cyc.has(k)?{e:G}:ev(C[k].f);}catch(x){v=x;}return memo[k]=v;}
function refCells(n){if(n[0]=='r')return[cellVal(n[1],n[2])];let a=[];for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)a.push(cellVal(c,r));return a;}
function tb(t){if(t[0]!='r'&&t[0]!='g')E(V);return[t[1],t[2],t[0]=='r'?t[1]:t[3],t[0]=='r'?t[2]:t[4]];}
function ed(x){let o=[];for(let m of C[x].m)if(m[0]=='r'){let y=m[2]*26+m[1];C[y]?.f&&o.push(y);}else for(let y of F){let r=y/26|0,c=y%26;if(r>=m[2]&&r<=m[4]&&c>=m[1]&&c<=m[3])o.push(y);}return o;}
function sr(t,k,s){for(let y of ed(k))if(y==t)return 1;else if(!s.has(y)){s.add(y);if(sr(t,y,s))return 1;}return 0;}
function ev(n){
switch(n[0]){
case 'n':case 's':case 'b':return n[1];
case 'N':E(N);
case 'r':{let v=cellVal(n[1],n[2]);return isE(v)?E(v.e):v;}
case 'g':E(V);
case 'p':return toNum(ev(n[1]))/100;
case 'u':{let v=ev(n[2]);return n[1]=='+'?v:-toNum(v);}
case 'o':return bo(n);
case 'c':return fn(n);
}
E(V);
}
function bo(n){
let op=n[1],l=ev(n[2]),r=ev(n[3]);
if(op=='&')return toTxt(l)+toTxt(r);
if('=<>'.includes(op[0])){let c=cmp(l,r);return{'=':c==0,'<>':c!=0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[op];}
l=toNum(l);r=toNum(r);
if(op=='/'&&r==0)E(D);
if(op=='^'&&l==0&&r<=0)E(r==0?U:D);
let v={'+':l+r,'-':l-r,'*':l*r,'/':l/r,'^':l**r}[op];
if(!isFinite(v))E(U);
return v;
}
function agg(nm,a){
let ns=[];
for(let x of a){
if(x[0]=='r'||x[0]=='g'){for(let v of refCells(x)){if(isE(v))throw v;if(v===+v)ns.push(v);}}
else ns.push(toNum(ev(x)));
}
if(nm=='SUM'||nm=='AVERAGE'){let s=ns.reduce((x,y)=>x+y,0);if(!isFinite(s))E(U);if(nm[0]=='A'&&!ns.length)E(D);return nm=='SUM'?s:s/ns.length;}
return ns.reduce((a,b)=>M[nm=='MIN'?'min':'max'](a,b),ns[0]??0);
}
function cnt(a){
let n=0;
for(let x of a){
if(x[0]=='r'||x[0]=='g'){for(let v of refCells(x))if(v===+v)n++;}
else{try{let v=ev(x);n+=/number|boolean/.test(typeof v)||typeof v=='string'&&NR.test(v.trim())?1:0;}catch(e){}}
}
return n;
}
function cat(a){
let s='';
for(let x of a){
if(x[0]=='r'||x[0]=='g'){for(let v of refCells(x)){if(isE(v))throw v;s+=toTxt(v);}}
else s+=toTxt(ev(x));
}
return s;
}
function fn(n){
let nm=n[1],a=n[2];
if(!a.length)E(V);
let q=AC[nm];if(q&&(a.length<q[0]||a.length>q[1]))E(V);
if(nm=='SUM'||nm=='AVERAGE'||nm=='MIN'||nm=='MAX')return agg(nm,a);
if(nm=='COUNT')return cnt(a);
if(nm=='CONCAT')return cat(a);
if(nm=='IF')return toBool(ev(a[0]))?ev(a[1]):a[2]?ev(a[2]):false;
if(nm=='VLOOKUP'||nm=='MATCH'){
let L=nm=='VLOOKUP';
let v=ev(a[0]);if(v===undefined)E(A);
let d=tb(a[1]);
if(L){let col=toInt(ev(a[2]));let ap=a[3]?toBool(ev(a[3])):true;if(col<1)E(V);if(col>d[2]-d[0]+1)E(R);let i=lookup(v,refCells(['g',d[0],d[1],d[0],d[3]]),ap?1:0);if(i<0)E(A);return cellVal(d[0]+col-1,d[1]+i);}
let ty=a[2]?M.sign(toInt(ev(a[2]))):1;
if(d[3]>d[1]&&d[2]>d[0])E(A);
let i=lookup(v,refCells(a[1]),ty);
if(i<0)E(A);
return i+1;
}
if(nm=='INDEX'){
let d=tb(a[0]),h=d[3]-d[1]+1,w=d[2]-d[0]+1,row,col;
if(a.length==2){let x=toInt(ev(a[1]));h==1&&w>1?(row=1,col=x):(row=x,col=1);}
else{row=toInt(ev(a[1]));col=toInt(ev(a[2]));}
if(row<1||col<1)E(V);
if(row>h||col>w)E(R);
return cellVal(d[0]+col-1,d[1]+row-1);
}
if(nm=='LEFT'||nm=='RIGHT'||nm=='LEN'){
let s=toTxt(ev(a[0]));
if(nm=='LEN')return s.length;
let m=a[1]?toInt(ev(a[1])):1;
if(m<0)E(V);
if(nm=='LEFT')return s.slice(0,m);
return m==0?'':s.slice(-m);
}
if(nm=='DATE'){
let[y,mo,d]=a.map(x=>toInt(ev(x)));
if(y<1900||y>9999)E(U);
let s=(Date.UTC(y,mo-1,d)-B0)/864e5;
if(s<61||s>2958465)E(U);
return s;
}
if(nm=='YEAR'||nm=='MONTH'||nm=='DAY'){
let s=M.floor(toNum(ev(a[0])));
if(s<61||s>2958465)E(U);
let d=new Date(B0+s*864e5);
return d['getUTC'+(nm[0]=='Y'?'FullYear':nm[0]=='M'?'Month':'Date')]()+ +(nm[0]=='M');
}
E(N);
}
for(let id of fs.readdirSync(I).sort()){
let ls=fs.readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n');
C=[];F=[];memo=[];
for(let ln of ls)if(ln){
let t=ln.indexOf('\t'),ref=ln.slice(0,t),ct=ln.slice(t+1);
let c=ref.charCodeAt(0)-65,r=+ref.slice(1),k=r*26+c;
if(ct[0]=='='){C[k]={f:(S=ct.slice(1),j=0,Q=[],P(0)),m:Q};F.push(k);}
else{let v=ct[0]=="'"?ct.slice(1):/^(TRUE|FALSE)$/.test(ct)?ct=='TRUE':/^-?\d+(\.\d+)?$/.test(ct)?+ct:ct;C[k]={v};}
}
cyc=new Set();
for(let k of F)if(sr(k,k,new Set([k])))cyc.add(k);
let out=[];
for(let k of F){
let v=evalCell(k);
let s=v===undefined?'0':isE(v)?v.e:typeof v=='string'?JSON.stringify(v):v===true?'TRUE':v===false?'FALSE':''+v;
out.push(Buffer.from([65+k%26])+(k/26|0)+'\t'+s+'\n');
}
fs.mkdirSync(O+'/'+id,{recursive:true});
fs.writeFileSync(O+'/'+id+'/values.txt',out.join(''));
}
