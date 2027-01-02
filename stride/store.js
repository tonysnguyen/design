import {$,storage,earned,reward,hideReward,reducedMotion,revision} from './core.js?v=20270102g';
let displayed;
const prizes=[
  ['Favorite pastry',40,'🥐'],
  ['Fresh Cups matcha ube tea',70,'images/fresh-cups.webp'],
  ['Cheat meal',100,'🍔'],
  ['Dinner date',200,'🍽️']
];
function walletMeter(earned,spent){
  const available=earned-spent;
  const ready=prizes.filter(([,price])=>price<=available);
  const next=prizes.find(([,price])=>price>available);
  const max=prizes.at(-1)[1];
  const meter=document.createElement('section');
  meter.className='xp-meter';
  meter.setAttribute('aria-label','Spendable XP');
  const summary=document.createElement('div');
  summary.className='xp-summary';
  const balance=document.createElement('strong');
  balance.textContent=available+' XP available';
  const unlocked=document.createElement('span');
  unlocked.textContent=ready.length+' of '+prizes.length+' ready';
  summary.append(balance,unlocked);
  const track=document.createElement('div');
  track.className='xp-track';
  track.setAttribute('aria-hidden','true');
  const fill=document.createElement('span');
  fill.className='xp-fill';
  fill.style.width=Math.max(0,Math.min(100,available/max*100))+'%';
  track.append(fill);
  for(const [,price] of prizes){
    const tick=document.createElement('span');
    tick.className='xp-marker';
    tick.style.left=price/max*100+'%';
    tick.dataset.ready=String(available>=price);
    tick.textContent=price;
    track.append(tick);
  }
  const hint=document.createElement('p');
  hint.className='xp-hint';
  hint.textContent=next ? (next[1]-available)+' XP to unlock '+next[0] : 'All rewards are ready to redeem.';
  const totals=document.createElement('small');
  totals.textContent=earned+' XP earned · '+spent+' XP spent';
  meter.append(summary,track,hint,totals);
  return meter;
}
const purchase=$('purchase');
let pendingPurchase=null,redeeming=false;
let receiptFlight, refreshAfterReceipt=false;
function receiptTarget(store,row){
  const view=store.getBoundingClientRect(),rect=row.getBoundingClientRect();
  const offset=rect.top-view.top+store.scrollTop;
  // Leave space for the history heading when possible, even on small phones.
  const top=Math.min(offset-44,offset+rect.height-view.height+14);
  const bottom=Math.min(offset,offset+rect.height-view.height+14);
  const goal=Math.max(top,Math.min(store.scrollTop,bottom));
  return Math.max(0,Math.min(store.scrollHeight-store.clientHeight,goal));
}
export function settleReceipt(){
  if(!receiptFlight)return;
  const {row,card,frame,store}=receiptFlight;
  cancelAnimationFrame(frame);
  store.scrollTop=receiptTarget(store,row);
  row.style.opacity='';
  card.remove();
  receiptFlight=null;
  purchase.close();
  purchase.classList.remove('delivering');
  $('purchase-form').style.transform='';
  $('purchase-form').style.opacity='';
  $('purchase-scrim').style.opacity='';
  if(!$('shop').hidden)$('rewards').focus({preventScroll:true});
  if(refreshAfterReceipt){
    refreshAfterReceipt=false;
    shop();
  }
}
function landReceipt(row,message){
  const store=$('rewards-scroll');
  const rect=row.getBoundingClientRect();
  const from=store.scrollTop;
  const to=receiptTarget(store,row);
  if(reducedMotion.matches){
    purchase.close();
    store.scrollTop=to;
    $('rewards').focus({preventScroll:true});
    reward(message);
    return;
  }
  hideReward();
  const toast=$('toast');
  toast.textContent=message;
  const card=document.createElement('div');
  card.className='receipt-flight purchase-history';
  card.setAttribute('aria-hidden','true');
  const label=document.createElement('div');
  label.className='receipt-label';
  label.textContent='✓ Purchase confirmed';
  const list=document.createElement('ol');
  list.append(row.cloneNode(true));
  card.append(label,list);
  card.style.left=(rect.left-1)+'px';
  card.style.width=(rect.width+2)+'px';
  const sheet=$('purchase-form'),scrim=$('purchase-scrim');
  purchase.append(card);
  purchase.classList.add('delivering');
  // Measure the settled sheet, not a partially revealed one.
  const bounds=sheet.getBoundingClientRect();
  const labelHeight=label.offsetHeight;
  const startY=bounds.top+18;
  const startScale=Math.min(1,(bounds.width-32)/(rect.width+2));
  let target=to,landing=rect.top+from-to-labelHeight-1;
  row.style.opacity='0';
  const flight=receiptFlight={row,card,frame:null,store,dirty:false};
  let first;
  function animate(now){
    if(flight.dirty){
      flight.dirty=false;
      const next=row.getBoundingClientRect();
      target=receiptTarget(store,row);
      landing=next.top+store.scrollTop-target-labelHeight-1;
      card.style.left=(next.left-1)+'px';
      card.style.width=(next.width+2)+'px';
    }
    first??=now;
    const ms=now-first;
    // Fade both layers on the same clock. The receipt stays invisible until they clear.
    const phase=(start,duration)=>Math.max(0,Math.min(1,(ms-start)/duration));
    const smooth=t=>t*t*(3-2*t);
    const exit=smooth(phase(0,280));
    const pop=phase(280,300);
    const drop=phase(580,520);
    const settle=phase(1100,180);
    const ease=smooth(drop);
    sheet.style.opacity=scrim.style.opacity=String(1-exit);
    sheet.style.transform='translateY('+(bounds.height*exit)+'px)';
    if(target!==from)store.scrollTop=from+(target-from)*ease;
    const bounce=3*Math.sin(Math.PI*settle)**2;
    const y=startY+(landing-startY)*ease+bounce;
    const spring=1-.06*(1-pop)**2+.065*Math.sin(Math.PI*pop)*(1-pop);
    const scale=(startScale+(1-startScale)*ease)*spring;
    card.style.transform='translateY('+y+'px) scale('+scale+')';
    card.style.opacity=String(smooth(phase(280,150)));
    label.style.opacity=String(1-ease);
    card.style.setProperty('--lift',String(1-ease));
    if(settle<1)flight.frame=requestAnimationFrame(animate);
    else settleReceipt();
  }
  flight.frame=requestAnimationFrame(animate);
}
reducedMotion.addEventListener('change',settleReceipt);
for(const event of ['pointerdown','wheel','keydown','touchstart']){
  $('rewards-scroll').addEventListener(event,settleReceipt,{passive:true});
}
window.addEventListener('resize',()=>{
  if(receiptFlight)receiptFlight.dirty=true;
});
function openPurchase(name,cost,visual){
  const wallet=storage.wallet?.();
  if(!wallet||redeeming||purchase.open||refund.open)return;
  const balance=earned()-wallet.spent;
  if(balance<cost){shop();return}
  pendingPurchase={name,cost,wallet,balance};
  $('purchase-art').replaceChildren(visual.cloneNode(true));
  $('purchase-name').textContent=name;
  $('purchase-balance').textContent=(balance-cost)+' XP';
  $('purchase-confirm').textContent='Spend '+cost+' XP';
  purchase.showModal();
}
$('purchase-cancel').onclick=()=>purchase.close();
purchase.onclick=e=>{
  if(!receiptFlight&&!redeeming&&e.target===purchase)purchase.close();
};
purchase.oncancel=e=>{if(redeeming)e.preventDefault()};
purchase.onclose=()=>{if(!purchase.open)settleReceipt()};
$('purchase-form').onsubmit=async e=>{
  e.preventDefault();
  if(!purchase.open||!pendingPurchase||redeeming)return;
  const {name,cost,wallet,balance}=pendingPurchase;
  pendingPurchase=null;
  if(wallet!==storage.wallet?.()||earned()-wallet.spent!==balance){
    purchase.close();
    shop();
    reward('Balance changed. Please review again.');
    return;
  }
  redeeming=true;
  $('purchase-confirm').disabled=$('purchase-cancel').disabled=true;
  let message;
  try{
    await storage.redeem(name,cost);
    message=name+' purchased · '+cost+' XP spent';
  }catch(error){reward(error.message)}
  finally{
    redeeming=false;
    $('purchase-confirm').disabled=$('purchase-cancel').disabled=false;
    shop();
    if(!$('shop').hidden&&message&&purchase.open){
      const row=$('rewards-scroll').querySelector('.purchase-history li');
      if(row){landReceipt(row,message);return}
    }
    purchase.close();
    if(!$('shop').hidden)$('rewards').focus({preventScroll:true});
  }
};
const refund=$('refund');
let pendingRefund;
function askRefund(entry,when){
  if(redeeming||refund.open||purchase.open)return;
  pendingRefund=entry;
  $('refund-info').textContent=entry.name+' · '+when+'. This removes the purchase from history and returns '+entry.cost+' XP.';
  $('refund-confirm').textContent='Return '+entry.cost+' XP';
  refund.showModal();
}
$('refund-cancel').onclick=()=>refund.close();
refund.oncancel=e=>{if(redeeming)e.preventDefault()};
refund.onclose=()=>{pendingRefund=null};
$('refund-form').onsubmit=async e=>{
  e.preventDefault();
  if(!refund.open||!pendingRefund||redeeming)return;
  const entry=pendingRefund;
  redeeming=true;
  $('refund-confirm').disabled=$('refund-cancel').disabled=true;
  $('refund-confirm').textContent='Returning…';
  let message;
  try{
    await storage.refund(entry);
    message=entry.cost+' XP returned';
  }catch(err){message=err.message||'Could not return XP. Please try again.'}
  finally{
    redeeming=false;
    $('refund-confirm').disabled=$('refund-cancel').disabled=false;
    refund.close();
    shop();
    // A removed row must not transfer focus to the whole scroll region.
    const next=$('rewards-scroll').querySelector('.refund-button')||$('rewards');
    next.focus({preventScroll:true});
    reward(message);
  }
};
function purchaseHistory(entries){
  const section=document.createElement('section');
  section.className='purchase-history';
  const heading=document.createElement('h3');
  heading.textContent='Purchase history';
  section.append(heading);
  if(!entries.length){
    const empty=document.createElement('p');
    empty.textContent='No purchases yet.';
    section.append(empty);
    return section;
  }
  const list=document.createElement('ol');
  const format=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});
  for(const entry of [...entries].reverse()){
    const row=document.createElement('li');
    const item=document.createElement('div');
    const title=document.createElement('strong');
    title.textContent=entry.name;
    const when=document.createElement('time');
    when.dateTime=entry.date;
    when.textContent=format.format(new Date(entry.date));
    const spent=document.createElement('span');
    spent.textContent='−'+entry.cost+' XP';
    item.append(title,when);
    const remove=document.createElement('button');
    remove.className='refund-button';
    remove.type='button';
    remove.textContent='−';
    remove.setAttribute('aria-haspopup','dialog');
    remove.setAttribute('aria-label','Undo '+entry.name+' on '+when.textContent+' and return '+entry.cost+' XP');
    remove.onclick=()=>askRefund(entry,when.textContent);
    row.append(item,spent,remove);
    list.append(row);
  }
  section.append(list);
  return section;
}
let previousWallet,lastFill,lastWidth=0,fillAnimation;
function animateMeter(from=0){
  fillAnimation?.cancel();
  if(!lastFill||!lastWidth||reducedMotion.matches||!lastFill.animate||from===lastWidth)return;
  fillAnimation=lastFill.animate(
    [{transform:'scaleX('+from/lastWidth+')'},{transform:'scaleX(1)'}],
    {duration:from?420:760,easing:'cubic-bezier(.2,.77,.28,1)'});
}
reducedMotion.addEventListener('change',()=>fillAnimation?.cancel());
export function shop(enter=false){
  const w=storage.wallet?.();
  const total=earned(),root=$('rewards-scroll'),panel=$('balance-panel');
  const view=revision+':'+w?.spent+':'+w?.history.length+':'+!!storage.walletError;
  if(view===displayed&&w===previousWallet){
    if(enter)animateMeter();
    return;
  }
  if(receiptFlight){
    refreshAfterReceipt=true;
    return;
  }
  displayed=view;
  previousWallet=w;
  const from=enter?0:lastWidth;
  const top=root.scrollTop;
  root.replaceChildren();
  panel.replaceChildren();
  lastFill=null;
  lastWidth=0;
  if(!w){
    const message=document.createElement('p');
    message.className='xp-meter';
    message.textContent=storage.walletError?'Can’t load your XP balance. Check your connection and reload.':'Checking your XP balance…';
    panel.append(message);
    return;
  }
  const available=total-w.spent;
  const meter=walletMeter(total,w.spent);
  panel.append(meter);
  lastFill=meter.querySelector('.xp-fill');
  lastWidth=parseFloat(lastFill.style.width);
  animateMeter(from);
  const grid=document.createElement('div');
  grid.className='reward-grid';
  root.append(grid);
  for(const [name,cost,art] of prizes){
    const b=document.createElement('button');
    b.className='reward-item';
    const ready=available>=cost;
    b.dataset.ready=String(ready);
    b.disabled=!ready;
    const visual=document.createElement('span');
    visual.className='reward-visual';
    visual.setAttribute('aria-hidden','true');
    if(art?.startsWith('images/')){
      const img=document.createElement('img');
      img.src=art;
      img.alt='';
      img.className='reward-icon';
      visual.append(img);
    }else{
      visual.textContent=art||'🎁';
    }
    const title=document.createElement('span');
    title.className='reward-name';
    title.textContent=name;
    const status=document.createElement('small');
    status.textContent=ready?'Ready to redeem':(cost-available)+' XP to unlock';
    const price=document.createElement('span');
    price.className='reward-price';
    price.textContent=cost+' XP';
    b.append(visual,title,status,price);
    b.setAttribute('aria-haspopup','dialog');
    b.onclick=()=>openPurchase(name,cost,visual);
    grid.append(b);
  }
  root.append(purchaseHistory(w.history));
  root.scrollTop=top;
}
