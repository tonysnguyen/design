const $=id=>document.getElementById(id), mayo='https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/', cardio=['Treadmill warm-up','20 min · Easy run or walk','Walk for 5 minutes, then jog or walk for 10 at a comfortable pace. Finish with 5 minutes of easy walking. A bike or elliptical works too.'];
const plans={
1:['Legs & glutes',cardio,['Seated leg press','Legs · 1 light set','Set your feet shoulder-width apart. Push slowly without locking your knees. Keep knees tracking over your feet as you return. Start with a light load for 8 controlled reps.',mayo+'leg-press/vid-20084684'],['Dumbbell carry','Core · 2 × 20 seconds','Walk on a clear, level path with a light dumbbell in each hand. Stay tall and keep your shoulders relaxed. Rest between carries.']],
2:['Back & balance',cardio,['Seated row','Upper back · 1 light set','Sit tall and pull the handles towards your waist. Keep your torso steady. Slowly release. Try 8 smooth repetitions.',mayo+'seated-row/vid-20084688'],['BOSU balance','Balance · 2 × 15 seconds','Place the dome up beside a stable support. Hold on and step up with both feet. Keep your knees soft. If unsteady, do the same on the floor.','https://bosu.com/blogs/quick-hits/basic-balance']],
3:['Chest & mobility',cardio,['Chest press','Chest · 1 light set','Adjust the seat so the grips sit just below shoulder height. Press forward without locking elbows or arching your back. Return slowly. Try 8 easy reps.',mayo+'chest-press/vid-20084687'],['Hip & ankle mobility','Mobility · 5 min','Hold a stable support and gently rock each knee forward over the toes, heel down. Follow with small, slow standing hip circles on each side. Stay in a comfortable range.']]
};
const run=['Easy run or walk','Optional · Any distance','Start and finish with an easy walk. Choose a pace that feels comfortable and take walking breaks as needed. Log time or distance in your notes.'];
const labels=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], names=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const date=(y,m,d)=>new Date(y,m,d,12), today=()=>{const t=new Date();return date(t.getFullYear(),t.getMonth(),t.getDate())}, add=(d,n)=>date(d.getFullYear(),d.getMonth(),d.getDate()+n), day=d=>(d.getDay()+6)%7, monday=d=>add(d,-day(d)), key=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-'), fmt=(d,o={month:'short',day:'numeric'})=>d.toLocaleDateString('en-US',o);
const storage='stride:amy:v1';let data={},selected=today(),opened=new Set(),timer;
try{data=JSON.parse(localStorage.getItem(storage)||'{}')}catch{warn()}
function warn(){$('notice').textContent='Browser storage unavailable. Changes may be lost on reload.'}
function save(){try{localStorage.setItem(storage,JSON.stringify(data))}catch{warn()}window.strideSave?.(data)}
const record=d=>data[key(d)]||{checks:[],note:''}, count=d=>record(d).checks.filter(Boolean).length, full=d=>count(d)===(plans[day(d)]?3:1), streak=w=>[1,2,3].filter(i=>full(add(w,i))).length;
function show(d){cancelFinish();selected=d;opened.clear();render()}
function reward(msg){clearTimeout(timer);$('toast').textContent=msg;$('toast').classList.add('show');timer=setTimeout(()=>$('toast').classList.remove('show'),2100)}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let burst, stride, position, trailWeek, runnerX;
function clearBurst(){
  burst?.remove();
  burst=null;
}
function celebrate(button){
  if(reducedMotion.matches || !button.animate) return;
  const group=document.createElement('span');
  group.className='burst';
  group.setAttribute('aria-hidden','true');
  button.append(group);
  burst=group;
  const colors=['#ffbe27','#ff653e','#ffda58','#13a57a','#ff8c32','#fff3ad'];
  for(let i=0;i<12;i++){
    const star=document.createElement('span');
    const angle=(i+.35)*Math.PI/6;
    const radius=i%2?74:56;
    const x=Math.cos(angle)*radius, y=Math.sin(angle)*radius;
    const spin=i%2?40:-35;
    star.style.backgroundColor=colors[i%6];
    star.style.width=star.style.height=(i%2?15:23)+'px';
    group.append(star);
    const pop=star.animate([
      {transform:'translate(-50%, -50%) scale(.1)',opacity:0},
      {transform:'translate(-50%, -50%) translate('+x*.72+'px,'+y*.72+'px) scale(1.15)',opacity:1,offset:.32},
      {transform:'translate(-50%, -50%) translate('+x+'px,'+(y-3)+'px) rotate('+spin+'deg) scale(.65)',opacity:0}
    ],{duration:960,easing:'ease-out',fill:'forwards'});
    if(i===11)pop.onfinish=()=>{if(burst===group)clearBurst()};
  }
}
const finish=$('finish'), confetti=$('confetti');
let pendingFinish;
function cancelFinish(){
  clearTimeout(pendingFinish);
  pendingFinish=undefined;
}
function showFinish(w){
  cancelFinish();
  if(finish.open || key(monday(selected))!==key(w) || streak(w)!==3)return;
  const days=labels.map((_,i)=>add(w,i));
  const xp=days.reduce((sum,d)=>sum+count(d)*10,0);
  const messages=[
    'You showed up three times this week. Every visit is a step toward feeling stronger on your next run.',
    'Three gym days, nine checkmarks. Take a moment to enjoy what you did for yourself this week.',
    'You made time for your legs, your balance, and your strength. That’s a week to be proud of.'
  ];
  $('finish-message').textContent=messages[Math.floor(Date.UTC(w.getFullYear(),w.getMonth(),w.getDate())/604800000)%messages.length]||messages[0];
  $('finish-stats').textContent='3 gym days · '+xp+' XP this week';
  const scene=$('finish-scene').getContext('2d');
  trails.draw(scene,key(w),297,3);
  scene.drawImage($('runner'),300,55,44,40);
  finish.showModal();
  if(!reducedMotion.matches)rainConfetti();
}
function rainConfetti(){
  const colors=['#ffca51','#ff6948','#1ab795','#ffedb7','#77dbeb','#eaa0e2'];
  const pieces=document.createDocumentFragment();
  for(let i=0;i<64;i++){
    const piece=document.createElement('span');
    const side=i%2===0;
    piece.style.left=(side?Math.random()*45:55+Math.random()*45)+'%';
    piece.style.backgroundColor=colors[i%colors.length];
    piece.style.setProperty('--drift',((side?1:-1)*(10+Math.random()*65))+'px');
    piece.style.setProperty('--spin',(side?1:-1)*(380+Math.random()*680)+'deg');
    piece.style.animationDelay=(Math.random()*.85)+'s';
    piece.style.animationDuration=(2.35+Math.random()*1.45)+'s';
    pieces.append(piece);
  }
  confetti.replaceChildren(pieces);
}
$('finish-close').onclick=()=>finish.close();
finish.onclick=e=>{if(e.target===finish)finish.close()};
finish.onclose=()=>confetti.replaceChildren();
confetti.onanimationend=e=>{if(e.target.parentNode===confetti)e.target.remove()};
reducedMotion.addEventListener('change',()=>{
  if(reducedMotion.matches)confetti.replaceChildren();
  if(reducedMotion.matches){clearBurst();stopRun();placeRunner(position);drawRunner()}
});
function render(){
clearBurst();
const now=key(today()),w=monday(selected),end=add(w,6), days=labels.map((_,i)=>add(w,i)), s=streak(w),total=days.reduce((n,d)=>n+count(d),0);
$('range').textContent=fmt(w)+' – '+fmt(end)+', '+end.getFullYear();
$('progress').textContent=s===3?'3-day streak complete!':s+' of 3 gym days';
$('points').textContent=total*10+' XP this week';
moveRunner(s,key(w));
$('days').replaceChildren(...days.map((d,i)=>{
const b=document.createElement('button');b.className=plans[i]?'planned':'';if(key(d)===now)b.setAttribute('aria-current','date');b.setAttribute('aria-pressed',key(d)===key(selected));b.setAttribute('aria-label',names[i]+' '+fmt(d)+(full(d)?', completed':count(d)?', started':''));b.innerHTML=labels[i]+'<strong>'+d.getDate()+'</strong><em>'+(full(d)?'✓':count(d)?'•':plans[i]?'·':'')+'</em>';b.onclick=()=>show(d);return b}));
const i=day(selected),plan=plans[i],tasks=plan?plan.slice(1):[run],r=record(selected),n=count(selected);
$('detail').innerHTML='<div class="line"><h2>'+(plan?plan[0]:i>=5?'Weekend run':'Open day')+'</h2><span>'+(plan?'Columbia · '+n+'/3':n?'Logged':'Optional')+'</span></div>'+tasks.map(([title,desc,tip,link],k)=>'<article class="'+(r.checks[k]?'done':'')+'"><div class="row"><button class="task" aria-pressed="'+!!r.checks[k]+'"><span class="check">'+(r.checks[k]?'✓':'')+'</span><span>'+title+'<small>'+desc+'</small></span></button><button class="info" aria-label="How to: '+title+'" aria-expanded="'+opened.has(k)+'"><span>i</span></button></div><div class="guide" '+(opened.has(k)?'':'hidden')+'>'+tip+(link?'<a target="_blank" rel="noopener" href="'+link+'">View technique guide</a>':'')+'</div></article>').join('')+'<label for="notes">'+names[i]+' notes</label><textarea id="notes" placeholder="'+(plan?'Seat setting, weight, how it felt…':'Time, distance, how it felt…')+'"></textarea>';
$('notes').value=r.note;$('notes').oninput=()=>{r.note=$('notes').value;data[key(selected)]=r;save()};
document.querySelectorAll('article').forEach((a,k)=>{
const task=a.querySelector('.task'),info=a.querySelector('.info');
task.onclick=()=>{
  const before=streak(w);
  r.checks[k]=!r.checks[k];
  data[key(selected)]=r;
  save();
  render();
  document.querySelectorAll('.task')[k].focus({preventScroll:true});
  if(!r.checks[k]){
    if(streak(w)<3)cancelFinish();
    return;
  }
  const completed=full(selected);
  if(completed)celebrate($('days').children[i]);
  if(before<3 && streak(w)===3){
    clearTimeout(timer);
    $('toast').classList.remove('show');
    if(reducedMotion.matches)showFinish(w);
    else pendingFinish=setTimeout(()=>showFinish(w),1050);
  }else if(pendingFinish===undefined){
    reward(completed?(plan?'Gym day complete! +10 XP':'Run logged! +10 XP'):'+10 XP');
  }
};
info.onclick=()=>{if(opened.has(k))opened.delete(k);else opened.add(k);a.querySelector('.guide').hidden=!opened.has(k);info.setAttribute('aria-expanded',opened.has(k))};
});
}
$('prev').onclick=()=>show(add(selected,-7));$('next').onclick=()=>show(add(selected,7));$('range').onclick=$('today').onclick=()=>show(today());
function year(y){
const root=$('entries');root.innerHTML='<div class="week"><button aria-label="Previous year">‹</button><strong>'+y+'</strong><button aria-label="Next year">›</button></div><p id="summary"></p><div class="months"></div><footer>Weeks are grouped by their Thursday. Tap a Monday date to open that week.</footer>';
const buttons=root.querySelectorAll('button');buttons[0].onclick=()=>year(y-1);buttons[1].onclick=()=>year(y+1);
let visits=0,runs=0,perfect=0,best=0,chain=0,xp=0;
for(let d=date(y,0,1);d.getFullYear()===y;d=add(d,1)){xp+=count(d)*10;if(full(d)){if(plans[day(d)])visits++;else runs++}}
for(let m=0;m<12;m++){
const box=document.createElement('div');box.className='month';box.innerHTML='<strong>'+fmt(date(y,m,1),{month:'short'})+'</strong>';root.querySelector('.months').append(box);
for(let w=monday(date(y,m,4));add(w,3).getMonth()===m&&add(w,3).getFullYear()===y;w=add(w,7)){
const start=w,n=streak(w);chain=n===3?chain+1:0;best=Math.max(chain,best);if(n===3)perfect++;
const b=document.createElement('button');b.dataset.count=n;b.textContent=w.getDate()+' · '+n+'/3';b.setAttribute('aria-label',fmt(w)+' week, '+n+' of 3 gym days');b.onclick=()=>{$('log').close();show(add(start,1))};box.append(b)
}}
$('summary').textContent=visits+' gym days · '+runs+' runs · '+xp+' XP. '+perfect+' full weeks. Best streak: '+best+' weeks.';
}
$('year').onclick=()=>{cancelFinish();year(add(monday(selected),3).getFullYear());$('log').showModal()};$('close').onclick=()=>$('log').close();
// The runner and scenery share a position so that undo retraces the same view.
function stopRun(){
  if(stride!=null)cancelAnimationFrame(stride);
  stride=null;
}
function placeRunner(x){
  runnerX=x;
  $('runner').style.left=x/360*100+'%';
  trails.draw($('trail').getContext('2d'),trailWeek,x-3,Math.round((position-3)/99));
}
function moveRunner(s,week){
  const target=3+99*s;
  if(week===trailWeek && target===position)return;
  const start=runnerX;
  const moving=week===trailWeek && !reducedMotion.matches && Math.abs(target-start)>.5;
  stopRun();
  position=target;
  trailWeek=week;
  if(!moving){placeRunner(target);drawRunner();return}
  const distance=target-start, duration=440+Math.abs(distance)*5.6;
  const cycles=Math.max(1,Math.round(Math.abs(distance)/45));
  let began;
  function step(time){
    began??=time;
    const t=Math.min(1,(time-began)/duration);
    // A short acceleration and deceleration, with a steady pace in between.
    const progress=t-.12*Math.sin(2*Math.PI*t);
    placeRunner(start+distance*progress);
    if(t<1){
      drawRunner(cycles*progress,Math.min(1,t*8,(1-t)*8),distance<0);
      stride=requestAnimationFrame(step);
    }else{stride=null;placeRunner(target);drawRunner()}
  }
  stride=requestAnimationFrame(step);
}
// Half a gait cycle: foot strike, support, push-off and recovery.
// The opposite leg samples the same cycle half a turn later.
const gait=[
  [2,3, 3,6], [1,3, 1,6], [0,3,-1,6], [-1,3,-3,6],
  [-2,2,-5,5], [-1,2,-5,3], [1,2,-3,3], [3,2,-1,4],
  [3,2, 1,5], [2,3, 3,6]
];
function drawRunner(phase=0,effort=0,reverse=false){
  const c=$('runner').getContext('2d');
  c.setTransform(4,0,0,4,0,0);
  c.clearRect(0,0,22,20);
  const ink='#1b2930',skin='#ffbd84',shirt='#ff532d';
  const block=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const limb=(a,b,width,color)=>{
    c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
  };
  // Ground shadow stays planted while the body lifts on each push-off.
  const lift=effort*1.15*Math.sin(2*Math.PI*phase)**2;
  c.fillStyle='#72442e55';c.beginPath();c.ellipse(11,19.3,5-lift,0.7,0,0,2*Math.PI);c.fill();
  if(reverse){c.translate(22,0);c.scale(-1,1)}
  c.translate(11,13-lift);
  const leg=(offset,far)=>{
    const f=(phase+offset)%1*(gait.length-1),i=Math.floor(f);
    const rest=far?[-2,3,-4,5]:[2,3,4,5];
    const [kx,ky,fx,fy]=rest.map((value,j)=>value*(1-effort)+effort*(gait[i][j]+(gait[i+1][j]-gait[i][j])*(f-i)));
    const knee=[kx,ky], foot=[fx,fy];
    limb([0,0],knee,2.1,far?'#263b43':ink);
    limb(knee,foot,1.45,far?'#d68b69':skin);
    limb(foot,[fx+1.35,fy+.2],1.25,far?'#c24527':shirt);
    limb([fx-.4,fy+.7],[fx+1.7,fy+.7],.45,'#fff8dc');
  };
  const arm=(far)=>{
    const swing=effort*Math.cos(phase*2*Math.PI)*(far?1:-1);
    const elbow=[-.5+3.4*swing,-2.4-.85*swing];
    const hand=[elbow[0]+2.35,elbow[1]-2.3];
    const color=far?'#d68b69':skin;
    limb([1,-5],elbow,1.55,color);limb(elbow,hand,1.35,color);
    limb([1,-5],[-.1+1.7*swing,-4],2,far?'#c24527':shirt);
  };
  leg(.5,true);arm(true);leg(0,false);
  limb([0,-1],[1,-5],3.55,shirt);
  block(-1.5,-1.2,3.4,2.1,ink);
  block(.7,-7,1.7,1.8,skin);
  const tail=effort*Math.sin(phase*4*Math.PI)*.7;
  limb([0,-9],[-3,-9+tail],1.6,ink);
  limb([-3,-9+tail],[-5,-7+tail],1.7,ink);
  block(-.5,-11,4.5,3,ink);block(.4,-12,3,1,ink);
  block(.6,-9,3.5,2.6,skin);block(0,-9,1.4,1.5,ink);
  block(3,-8.8,.6,.65,ink);block(-.6,-9.8,4.9,.85,'#ffce69');
  arm(false);
}
render()

window.strideRecords=()=>data;
window.strideLoad=v=>{data=v;try{localStorage.setItem(storage,JSON.stringify(data))}catch{warn()}if(document.activeElement?.id!=='notes')render();window.strideRefreshWallet?.()};
window.strideEarned=()=>Object.values(data).reduce((n,r)=>n+r.checks.filter(Boolean).length*10,0);
const prizes=[
  ['Favorite pastry',40],
  ['Fresh Cups matcha ube tea',70],
  ['Cheat meal',100],
  ['Dinner date',200]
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
let redeeming=false;
function shop(){
  const w=window.strideWallet?.();
  const earned=window.strideEarned(),root=$('shop-content');
  root.replaceChildren();
  if(!w){
    const message=document.createElement('p');
    message.className='xp-meter';
    message.textContent=window.strideWalletError?'Can’t load your XP balance. Check your connection and reload.':'Checking your XP balance…';
    root.append(message);
    return;
  }
  const available=earned-w.spent;
  root.append(walletMeter(earned,w.spent));
  for(const [name,cost] of prizes){
    const b=document.createElement('button');
    b.className='reward-item';
    const ready=available>=cost;
    b.dataset.ready=String(ready);
    b.disabled=!ready||redeeming;
    if(name==='Fresh Cups matcha ube tea'){
      const img=document.createElement('img');
      img.src='images/ube-matcha.webp';
      img.alt='Fresh Cups iced ube matcha with purple and green layers';
      img.className='reward-photo';
      b.append(img);
    }
    const title=document.createElement('span');
    title.textContent=name+' · '+cost+' XP';
    const progress=document.createElement('progress');
    progress.max=cost;
    progress.value=Math.max(0,Math.min(cost,available));
    progress.setAttribute('aria-label','XP toward '+name);
    const status=document.createElement('small');
    status.textContent=ready?'Ready to redeem':(cost-available)+' XP to unlock';
    b.append(title,progress,status);
    b.onclick=async()=>{
      if(redeeming||!confirm('Redeem '+name+' for '+cost+' XP?'))return;
      redeeming=true;
      shop();
      try{
        await window.strideRedeem(name,cost);
        reward('Reward redeemed!');
      }catch(e){reward(e.message)}
      finally{redeeming=false;shop()}
    };
    root.append(b);
  }
  const h=document.createElement('h3');
  h.textContent='Redemption history';
  root.append(h);
  for(const r of [...w.history].reverse()){
    const p=document.createElement('p');
    p.textContent=r.name+' · '+r.cost+' XP · '+new Date(r.date).toLocaleDateString();
    root.append(p);
  }
}
window.strideRefreshWallet=()=>{if($('shop').open)shop()};$('rewards').onclick=()=>{shop();$('shop').showModal()};$('shop-close').onclick=()=>$('shop').close();
$('journal-button').onclick=()=>{const root=$('journal-content');root.replaceChildren();for(const [k,r] of Object.entries(data).sort((a,b)=>b[0].localeCompare(a[0]))){if(!r.note?.trim())continue;const b=document.createElement('button');b.className='reward-item';b.textContent=k;const p=document.createElement('p');p.textContent=r.note;p.style.whiteSpace='pre-wrap';b.onclick=()=>{$('journal').close();const [y,m,d]=k.split('-').map(Number);show(date(y,m-1,d));$('notes').focus()};root.append(b,p)}if(!root.children.length)root.textContent='No journal entries yet.';$('journal').showModal()};$('journal-close').onclick=()=>$('journal').close();
