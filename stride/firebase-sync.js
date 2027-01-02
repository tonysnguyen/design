import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,signInAnonymously} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,doc,collection,setDoc,onSnapshot,runTransaction} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const app=initializeApp({apiKey:'AIzaSyCCKIvwJJ2J1rttV6O8QcPZqD4FxouVXhw',authDomain:'gym-tracker-d0369.firebaseapp.com',projectId:'gym-tracker-d0369',storageBucket:'gym-tracker-d0369.firebasestorage.app',messagingSenderId:'485768992392',appId:'1:485768992392:web:838670b66ef84cb217f13d'});
import {$,storage,selected,today,key,earned} from './core.js?v=20270102h';
import {loadRecords,goHome,refresh} from './app.js?v=20270102h';
import {newReceipt,undoPurchase} from './wallet.js?v=20270102h';
const profiles=new Map();
let active, db, uid;
function status(){
  if(!active)return;
  const p=active;
  const msg=p.error || (!p.ready || !p.wallet?'Connecting to Firebase…':
    p.pending.size?'Saving changes…':p.offline||p.walletCached?'Offline or cached · Sync pending':'Synced with Firebase');
  $('notice').textContent=$('cloud-status').textContent=msg;
  $('detail').inert=$('notes').disabled=!p.ready||!!p.error;
  storage.walletError=!!p.error;
}
function update(p,redraw=false){
  if(active!==p)return;
  status();
  if(redraw)loadRecords(p.days);
  else refresh();
}
const emptyWallet=()=>({spent:0,history:[]});
function walletOf(s){
  const w=s.exists()?s.data():emptyWallet();
  if(!Number.isSafeInteger(w.spent)||w.spent<0||!Array.isArray(w.history)||w.history.some(e=>!e||!Number.isFinite(Date.parse(e.date))||!Number.isFinite(e.cost)||typeof e.name!=="string"))throw Error('Invalid wallet');
  return w;
}
function listen(p){
  const fail=(part,e)=>{
    const code=typeof e?.code==='string'&&/^[a-z0-9-]+$/.test(e.code)?e.code:'unknown';
    p.error=part+' failed ('+code+'). Sync paused.';
    p.ready=false;
    update(p);
  };
  const opts={includeMetadataChanges:true};
  onSnapshot(collection(db,...p.base,'days'),opts,s=>{
    p.offline=s.metadata.fromCache;
    let changed=!p.ready;
    for(const change of s.docChanges()){
      const d=change.doc,id=d.id;
      if(!/^\d{4}-\d{2}-\d{2}$/.test(id)||d.metadata.hasPendingWrites||p.pending.has(id))continue;
      if(change.type==='removed'){delete p.days[id];changed=true;continue}
      const raw=d.data(),next={checks:Array.isArray(raw.checks)?raw.checks.map(Boolean):[],note:typeof raw.note==='string'?raw.note:''};
      const current=p.days[id];
      if(current&&JSON.stringify(current)===JSON.stringify(next))continue;
      if(current&&p===active&&id===key(selected)&&document.activeElement===$('notes')){
        Object.assign(current,next);
        if($('notes').value!==current.note)$('notes').value=current.note;
      }else p.days[id]=next;
      changed=true;
    }
    if(!p.error)p.ready=true;
    update(p,changed);
  },e=>fail('Workout and journal read',e));
  onSnapshot(p.ref,opts,s=>{
    p.walletCached=s.metadata.fromCache;
    if(!s.metadata.hasPendingWrites){
      try{
        const w=walletOf(s);
        if(JSON.stringify(p.wallet)!==JSON.stringify(w))p.wallet=w;
      }catch{fail('Wallet read',{code:'invalid-wallet'});return}
    }
    update(p);
  },e=>fail('Wallet read',e));
}
function select(person){
  if(active?.person===person)return;
  if(active)active.selected=selected;
  const base=['strideUsers',uid,...(person==='Amy'?[]:['profiles','tony'])];
  const existing=profiles.get(person);
  active=existing||{person,base,ref:doc(db,...base,'wallet','main'),days:{},pending:new Map(),ready:false};
  profiles.set(person,active);
  $('person').textContent=person;
  for(const b of $('users').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.person===person);
  goHome();
  loadRecords(active.days,active.selected||today());
  status();
  if(!existing)listen(active);
}
function saveDay(id,dayRecord,field){
  const p=active;
  if(!p?.ready||p.error)return;
  const record=field==='note'?{note:dayRecord.note??''}:{checks:Array.from(dayRecord.checks,Boolean)};
  const token=Symbol();
  p.pending.set(id,token);
  status();
  setDoc(doc(db,...p.base,'days',id),record,{merge:true}).catch(()=>{
    p.error='Save failed · Check access before reloading';
  }).finally(()=>{
    if(p.pending.get(id)===token)p.pending.delete(id);
    update(p);
  });
}
async function changeWallet(change,action){
  const p=active;
  if(!p?.ready||p.error||p.offline||p.walletCached||p.pending.size||!p.wallet)
    throw Error('Wait for Firebase to sync, then try again.');
  const last=p.wallet;
  let result;
  try{
    result=await runTransaction(db,async tx=>{
      const w=walletOf(await tx.get(p.ref));
      const next=change(w,last);
      tx.set(p.ref,next,{merge:true});
      return next;
    });
  }catch(e){
    if(e.message==='Balance changed. Please review again.'||
       e.message==='This purchase is no longer in your history.'||
       e.message==='The balance changed. Check your purchase history.')throw e;
    throw Error(action+' not confirmed. Check your connection and history.');
  }
  // A listener may already have delivered a newer wallet while the transaction ran.
  if(p.wallet===last)p.wallet=result;
}
function spend(name,cost){
  const total=earned(),entry=newReceipt(name,cost);
  return changeWallet((w,last)=>{
    if(w.spent!==last.spent||w.spent+cost>total)throw Error('Balance changed. Please review again.');
    return {spent:w.spent+cost,history:[...w.history,entry]};
  },'Purchase');
}
function refund(entry){
  return changeWallet(w=>undoPurchase(w,entry),'XP return');
}
export async function connect(step=()=>{}){
  step('Starting Firebase Authentication');
  const auth=getAuth(app);
  step('Checking this browser’s account');
  await auth.authStateReady();
  if(!auth.currentUser){
    step('Anonymous sign-in');
    await signInAnonymously(auth);
  }
  uid=auth.currentUser.uid;
  step('Starting Firestore');
  db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
  storage.save=saveDay;
  storage.wallet=()=>active?.ready&&!active.error?active.wallet:null;
  storage.redeem=spend;
  storage.refund=refund;
  for(const b of $('users').querySelectorAll('button'))b.onclick=()=>{
    select(b.dataset.person);
    $('home-button').focus({preventScroll:true});
  };
  step('Reading Amy’s records');
  select('Amy');
}
