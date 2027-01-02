import {startDate,weekNumber,extraExercises} from './program.js?v=20270102h';
import {addGuideMedia,stopGuideVideo} from './technique.js?v=20270102h';
import {$,plans,planFor,runFor,schedule,weights,labels,names,today,add,day,monday,key,fmt,selected,selectDay,save,record,count,full,streak,reward,hideReward,reducedMotion} from './core.js?v=20270102h';
import {moveRunner} from './runner.js?v=20270102h';
import {trails} from './scenery.js?v=20270102h';
let burst;
const opened=new Set();
export function show(d){cancelFinish();selectDay(d);opened.clear();render();$('workout-scroll').scrollTop=0}
export function clearBurst(){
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
const confettiColors=['#ffca51','#ff6948','#1ab795','#ffedb7','#77dbeb','#eaa0e2'];
let pendingFinish;
export function cancelFinish(){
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
  $('finish-title').textContent='Week complete, '+$('person').textContent+'!';
  finish.showModal();
  if(!reducedMotion.matches)rainConfetti();
}
function rainConfetti(){
  const pieces=document.createDocumentFragment();
  for(let i=0;i<64;i++){
    const piece=document.createElement('span');
    const side=i%2===0;
    piece.style.left=(side?Math.random()*45:55+Math.random()*45)+'%';
    piece.style.backgroundColor=confettiColors[i%confettiColors.length];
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
  if(reducedMotion.matches)clearBurst()
});
const picker=$('program-week');
const firstWeek=startDate();
for(const [i,{phase}] of schedule.entries()){
  const option=document.createElement('option');
  option.value=String(i+1);
  option.textContent='Week '+(i+1)+' · '+fmt(add(firstWeek,i*7))+' · '+phase;
  picker.append(option);
}
picker.onchange=()=>{
  const n=Number(picker.value);
  if(n>=1 && n<=schedule.length)show(add(firstWeek,(n-1)*7+(plans[day(selected)]?day(selected):1)));
};
let renderedDate;
export function render(){
stopGuideVideo();
renderedDate=key(today());
clearBurst();
const now=renderedDate,w=monday(selected),end=add(w,6), days=labels.map((_,i)=>add(w,i)), s=streak(w),total=days.reduce((n,d)=>n+count(d),0);
const number=weekNumber(w);
const range=fmt(w)+' – '+(number&&w.getMonth()===end.getMonth()?end.getDate():fmt(end));
$('range').textContent=number?range:range+', '+end.getFullYear();
$('week-number').textContent=number?'W'+number+'/13':'';
picker.value=String(number);
picker.setAttribute('aria-label','Jump to program week. '+(number?'Week '+number+' of 13, '+schedule[number-1].phase+', ':'')+range+', '+end.getFullYear());
$('progress').textContent=s===3?'3-day streak complete!':s+' of 3 gym days';
$('points').textContent=total*10+' XP this week';
moveRunner(s,key(w));
$('days').replaceChildren(...days.map((d,i)=>{
const b=document.createElement('button');b.className=plans[i]?'planned':'';if(key(d)===now)b.setAttribute('aria-current','date');b.setAttribute('aria-pressed',key(d)===key(selected));b.setAttribute('aria-label',names[i]+' '+fmt(d)+(full(d)?', completed':count(d)?', started':''));b.innerHTML='<span>'+labels[i]+'</span><strong>'+d.getDate()+'</strong><em>'+(full(d)?'✓':count(d)?'•':plans[i]?'·':'')+'</em>';b.onclick=()=>show(d);return b}));
const i=day(selected),plan=planFor(selected,i),tasks=plan?plan.slice(1):[runFor(selected,i),weights],r=record(selected),n=count(selected);
$('workout-title').textContent=plan?plan[0]:i>=5?'Weekend run':'Open day';
const onToday=key(selected)===now;
$('today').textContent=onToday?'Today':'Go to today';
$('today').setAttribute('aria-disabled',String(onToday));
$('detail').innerHTML=tasks.map(([title,desc,tip,link],k)=>'<article class="'+(r.checks[k]?'done':'')+'"><div class="row"><button class="task" aria-pressed="'+!!r.checks[k]+'"><span class="check">'+(r.checks[k]?'✓':'')+'</span><span>'+title+'<small>'+desc+'</small></span></button><button class="info" aria-label="How to: '+title+'" aria-expanded="'+opened.has(k)+'"><span>i</span></button></div><div class="guide" '+(opened.has(k)?'':'hidden')+'>'+tip+(link?'<a target="_blank" rel="noopener" href="'+link+'">More technique tips ↗</a>':'')+'</div></article>').join('');
$('notes-jump').hidden=!!plan;
$('notes-jump').textContent=r.note?.trim()?'View notes ↓':'Add notes ↓';
document.querySelector('label[for="notes"]').textContent=names[i]+' notes';
$('notes').placeholder=plan?'Seat setting, weight, how it felt…':'Time, distance, sets, weight, how it felt…';
$('notes').value=r.note;$('notes').oninput=()=>{r.note=$('notes').value;$('notes-jump').textContent=r.note.trim()?'View notes ↓':'Add notes ↓';save(r,'note')};
$('detail').querySelectorAll('article').forEach((a,k)=>{
const task=a.querySelector('.task'),info=a.querySelector('.info');
task.onclick=()=>{
  const before=streak(w);
  r.checks[k]=!r.checks[k];
  save(r);
  const scroller=$('workout-scroll'),top=scroller.scrollTop;
  render();
  scroller.scrollTop=top;
  $('detail').querySelectorAll('.task')[k].focus({preventScroll:true});
  if(!r.checks[k]){
    if(streak(w)<3)cancelFinish();
    return;
  }
  const completed=full(selected);
  if(!plan||completed)celebrate($('days').children[i]);
  if(before<3 && streak(w)===3){
    hideReward();
    if(reducedMotion.matches)showFinish(w);
    else pendingFinish=setTimeout(()=>showFinish(w),1050);
  }else if(pendingFinish===undefined){
    reward(!plan ? (k===0?'Run or walk logged! +10 XP':'Weight room logged! +10 XP') :
      completed?'Gym day complete! +10 XP':'+10 XP');
  }
};
const guide=a.querySelector('.guide');
let mounted=false;
function updateGuide(){
  guide.hidden=!opened.has(k);
  info.setAttribute('aria-expanded',opened.has(k));
  if(!guide.hidden&&!mounted){
    if(!plan&&k===1){
      const choose=document.createElement('select');
      choose.setAttribute('aria-label','Weight room exercise demo');
      choose.className='exercise-choice';
      const examples=[plans[1][2],plans[2][2],plans[3][2],plans[1][3],...extraExercises].sort((a,b)=>a[0].localeCompare(b[0]));
      for(const [title] of examples)choose.add(new Option(title));
      const demo=document.createElement('div');
      const loadDemo=()=>{
        stopGuideVideo();
        const [title,,tip]=examples[choose.selectedIndex];
        demo.replaceChildren();
        demo.textContent=tip;
        addGuideMedia(demo,title);
      };
      choose.onchange=loadDemo;
      guide.append(choose,demo);
      loadDemo();
    }else addGuideMedia(guide,tasks[k][0]);
    mounted=true;
  }
}
if(opened.has(k))updateGuide();
info.onclick=()=>{
  stopGuideVideo();
  if(opened.has(k))opened.delete(k);else opened.add(k);
  updateGuide();
  if(!guide.hidden)guide.scrollIntoView({block:'start'});
};
});
}
$('notes-jump').onclick=()=>{
  $('notes').focus({preventScroll:true});
  $('notes').scrollIntoView({block:'nearest'});
};
$('prev').onclick=()=>show(add(selected,-7));$('next').onclick=()=>show(add(selected,7));
$('today').onclick=()=>{
  const current=today();
  if(key(selected)!==key(current))show(current);
};

export function checkDate(){
  if(renderedDate!==key(today())&&document.activeElement!==$('notes'))render();
}
