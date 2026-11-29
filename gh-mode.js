/* GitHubモード: GitHub Pages上ではPCサーバー無しで動く(単独プレイ)。PCが動いていれば自動/手動で切替 */
(()=>{
const H=location.hostname,ON=/\.github\.io$/.test(H)||/[?&]gh=1/.test(location.search);if(!ON)return;
const L=localStorage,base=location.pathname.replace(/[^/]*$/,''),Q=location.search+location.hash;
const J=(k,d)=>{try{return JSON.parse(L[k]||'')||d}catch(e){return d}},sv=(k,v)=>L[k]=JSON.stringify(v);
const NEED='create join hjoin start sjoin lstart slist tenter buy bgmbuy deco dsave pub rlist fadd tbuild webadmin cpcode dstart gstart finv'.split(' ');
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('mendako'+s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
let RD={users:{},scores:{}};fetch('gh_data.json?'+Date.now()).then(r=>r.json()).then(d=>RD=d).catch(()=>{});
const pb=async(p,salt)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);return [...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256))].map(b=>b.toString(16).padStart(2,'0')).join('')};
let news=[];fetch('news/posts.json').then(r=>r.json()).then(a=>news=a.map(p=>({id:p.id,ts:p.ts,title:p.title,pop:!!p.popup,url:base+'news/'+p.id+'/'}))).catch(()=>{});
const full=(i,u)=>({id:i,type:u.type,icon:u.icon,col:u.col||'',deco:[],ct:'',pimg:'',img:'',skin:-1,fx:-1,stars:u.stars||0,own:[],bg:-1,log:[],town:null,mbgm:0,mbo:[],dc:'',gg:'',tester:false});
class MockWS{
 constructor(){this.readyState=0;this.me=null;setTimeout(()=>{this.readyState=1;this.onopen&&this.onopen()},50)}
 r(o){setTimeout(()=>this.onmessage&&this.onmessage({data:JSON.stringify(o)}),10)}
 close(){this.readyState=3}
 login(i,u){this.me=i;this.r({t:'user',u:full(i,u)});this.r({t:'sb',top:{},rank:[],online:1});if(news.length)this.r({t:'news',l:news})}
 async send(s){const m=JSON.parse(s),t=m.t,U=J('gh_users',{}),i=this.me;
  if(t=='reg'){const id=String(m.id||'').trim().slice(0,16);if(!id||!m.pw)return this.r({t:'err',m:'IDとパスワードを入力してください'});
   if(U[id]||RD.users[id])return this.r({t:'err',m:'そのIDはすでに使われています'});U[id]={pw:await hash(m.pw),type:(+m.type||0)%5,icon:String(m.icon||'🐙').slice(0,4),stars:0};sv('gh_users',U);this.login(id,U[id])}
  else if(t=='login'){const id=String(m.id||'').trim();let u=U[id];if(!u&&RD.users[id]){const R=RD.users[id];if(R.pw==await pb(await hash(String(m.pw||'')),R.salt)){u=U[id]={pw:await hash(String(m.pw)),type:R.type,icon:R.icon,col:R.col,stars:R.stars};sv('gh_users',U);const B=J('gh_scores',{});for(const k in RD.scores||{})if(RD.scores[k][id]!=null){(B[k]=B[k]||{})[id]=Math.min(RD.scores[k][id],B[k][id]??1e9)}sv('gh_scores',B)}}
   if(u&&u.pw==await hash(String(m.pw||'')))this.login(id,u);else this.r({t:'err',m:'IDかパスワードが違います'})}
  else if(!i)return;
  else if(t=='score'){const B=J('gh_scores',{}),st=+m.stage,tm=+m.time;if(st>=0&&st<120&&tm>=1){const d=B[st]=B[st]||{};if(!(i in d)||tm<d[i])d[i]=tm;sv('gh_scores',B)}}
  else if(t=='stars'){U[i].stars=(U[i].stars||0)+Math.max(0,Math.min(100,+m.n||0));sv('gh_users',U);this.r({t:'user',u:full(i,U[i]),up:1})}
  else if(t=='upd'){if(m.icon)U[i].icon=String(m.icon).slice(0,4);if(m.pw)U[i].pw=await hash(String(m.pw));if(/^#[0-9a-f]{6}$/i.test(m.col||''))U[i].col=m.col;sv('gh_users',U);this.r({t:'user',u:full(i,U[i]),saved:1})}
  else if(t=='sb'){const B=J('gh_scores',{}),top={};for(const k in B)top[k]=Object.entries(B[k]).sort((a,b)=>a[1]-b[1]).slice(0,10);this.r({t:'sb',top,rank:[],online:1})}
  else if(NEED.includes(t)){const n=Date.now();if(n-(this.w||0)>3000){this.w=n;this.r({t:'err',m:'この機能はPCサーバーに切り替えると使えます(左下のボタン)'})}}}
}
if(L.ghmode!='pc'||/[?&]gh=1/.test(location.search))window.WebSocket=MockWS;
// ---- 切替 ----
let sj=null;const pcUrl=async()=>{try{sj=await (await fetch('server.json?'+Date.now())).json()}catch(e){return null}
 if(!sj||!sj.url)return null;try{const c=new AbortController();setTimeout(()=>c.abort(),3500);await fetch(sj.url+'/netconf',{mode:'no-cors',signal:c.signal});return sj.url}catch(e){return null}};
const go=u=>location.href=u+'/'+(Q.startsWith('?')?Q.replace(/[?&]gh=1/,''):Q);
const pill=document.createElement('button');pill.style.cssText='position:fixed;left:8px;bottom:8px;z-index:99;padding:6px 12px;border:2px solid #fd3;border-radius:14px;background:#10243acc;color:#fff;font:700 13px sans-serif';
pill.textContent='☁ GitHubモード(単独)';document.addEventListener('DOMContentLoaded',()=>document.body.append(pill));
let first=1;const chk=async()=>{const u=await pcUrl();if(u){pill.textContent='🖥 PCサーバーに切り替え';pill.onclick=()=>{L.ghmode='auto';go(u)};
  if(first&&L.ghmode!='gh')go(u)}
 else{pill.textContent='☁ GitHubモード(PCは停止中)';pill.onclick=()=>{L.ghmode='gh';window.tick&&tick('PCが動いたら、このボタンが「PCサーバーに切り替え」に変わります')}}};
chk().then(()=>first=0);setInterval(chk,20000);
})();
