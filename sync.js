const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const {initializeApp}=await import(V+'app.js');
const {getAuth,signInWithEmailAndPassword,onAuthStateChanged}=await import(V+'auth.js');
const F=await import(V+'firestore.js');
const app=initializeApp(window.CONFIG.firebase),auth=getAuth(app),db=F.initializeFirestore(app,{localCache:F.persistentLocalCache()});
let last={},obj={},started=false,dirty=false;
const ref=(c,i)=>F.doc(db,c,i),err=e=>alert('Sync error: '+(e.code||e.message)+'\nScreenshot അയക്കൂ');
const clean=(o,skip)=>{const r={};Object.keys(o).sort().forEach(k=>{if(k!==skip)r[k]=o[k]});return r};
function flat(){const m={};let n=0;const put=(o,k,p,skip)=>{if(o.ord===undefined)o.ord=Date.now()+(n++)/1000;obj[o.id]=o;m[o.id]={k,p,j:JSON.stringify(clean(o,skip))}};
 window.S.customers.forEach(c=>{put(c,'c','','groups');c.groups.forEach(g=>{put(g,'g',c.id,'items');g.items.forEach(i=>put(i,'i',g.id))})});return m}
let keep=false;
window.save=()=>{window.caps();const m=flat();for(const id in m){const a=last[id];if(!a||a.j!==m[id].j||a.p!==m[id].p)F.setDoc(ref('ifix',id),m[id]).catch(err)}
 if(!keep)for(const id in last)if(!m[id])F.deleteDoc(ref('ifix',id)).catch(err);
 last=keep?{...last,...m}:m};
function build(){const all=Object.entries(last).map(([id,d])=>{const o=obj[id]||(obj[id]={}),v=JSON.parse(d.j);
  Object.keys(o).forEach(k=>{if(!(k in v)&&k!=='groups'&&k!=='items')delete o[k]});Object.assign(o,v);return{o,k:d.k,p:d.p}}).sort((a,b)=>a.o.ord-b.o.ord);
 const of=(k,p)=>all.filter(x=>x.k===k&&x.p===p).map(x=>x.o);
 window.S.customers=of('c','').map(c=>{c.groups=of('g',c.id).map(g=>{g.items=of('i',g.id);return g});return c})}
const typing=()=>/INPUT|TEXTAREA/.test(document.activeElement?.tagName);
const draw=()=>{if(typing()){dirty=true;return}dirty=false;const v=window.view;if(v.c&&!window.fc(v.c))v.c=null;window.render()};
document.addEventListener('focusout',()=>setTimeout(()=>{if(dirty)draw()},300));
window.putP=(k,d)=>{F.setDoc(ref('ifix_ph',k),{d}).catch(err);return Promise.resolve()};
window.getP=k=>F.getDoc(ref('ifix_ph',k)).then(s=>s.data()?.d,()=>null);
const badge=document.createElement('div');badge.style.cssText='position:fixed;bottom:6px;left:6px;font:12px sans-serif;padding:3px 8px;border-radius:9px;background:#000a;color:#fff;z-index:5';document.body.appendChild(badge);
function start(){if(started)return;started=true;document.getElementById('login').remove();
 F.onSnapshot(F.collection(db,'ifix'),{includeMetadataChanges:true},s=>{
  badge.textContent=s.metadata.hasPendingWrites||s.metadata.fromCache?'⏳ Sync ആയിട്ടില്ല':'✅ Synced';
  const m={};s.docs.forEach(d=>m[d.id]=d.data());const sig=x=>Object.keys(x).sort().map(i=>i+x[i].p+x[i].j).join();
  if(sig(m)===sig(last))return;last=m;build();draw()},err)}
const L=document.createElement('div');L.id='login';L.style.cssText='position:fixed;inset:0;background:#fff;color:#111;z-index:999;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:30px';
L.innerHTML='<h2>I FIX RETURN</h2><input id="pw" type="password" placeholder="Team password" style="padding:14px;font-size:18px"><button id="go" class="btn">Login</button>';
document.body.appendChild(L);
document.getElementById('go').onclick=()=>signInWithEmailAndPassword(auth,window.CONFIG.teamEmail,document.getElementById('pw').value).catch(()=>alert('Password തെറ്റാണ് / internet ഇല്ല'));
onAuthStateChanged(auth,u=>{if(u)start()});
window.doRestore=()=>{const f=document.createElement('input');f.type='file';f.onchange=()=>f.files[0].text().then(window.onRestoreData);window.cnInput=f;f.click()};
const restore=window.onRestoreData;
window.onRestoreData=t=>{keep=true;const ask=window.askConfirm;window.askConfirm=(m,l,fn)=>ask('Backup-ലെ ഡാറ്റ ചേർക്കട്ടെ? ഒന്നും ഡിലീറ്റ് ആവില്ല.','Import',()=>{keep=true;fn();setTimeout(()=>{keep=false;build();draw()},1500)});restore(t);window.askConfirm=ask;keep=false};
