import {$,plans,names,date,today,add,day,monday,key,fmt,record,count,full,revision} from './core.js?v=20270102g';
let lastView;
function annualStats(y){
  let visits=0,runs=0,perfect=0,best=0,chain=0,xp=0;
  for(let d=date(y,0,1);d.getFullYear()===y;d=add(d,1)){
    xp+=count(d)*10;
    if(plans[day(d)]){if(full(d))visits++;}
    else if(record(d).checks[0])runs++;
  }
  const months=[];
  for(let m=0;m<12;m++){
    const weeks=[];
    // Group each Monday–Sunday week by its Thursday, including year boundaries.
    for(let w=monday(date(y,m,4));add(w,3).getMonth()===m;w=add(w,7)){
      const checks=[1,2,3].map(i=>full(add(w,i)));
      const n=checks.filter(Boolean).length;
      chain=n===3?chain+1:0;
      best=Math.max(best,chain);
      if(n===3)perfect++;
      weeks.push({start:w,checks,n});
    }
    months.push(weeks);
  }
  return {visits,runs,perfect,best,xp,months};
}
export function year(y,goHome){
  const view=y+':'+revision+':'+key(monday(today()));
  if(view===lastView)return;
  lastView=view;
  const stats=annualStats(y), root=$('entries'),current=key(monday(today()));
  $('year-title').textContent=y;
  $('year-prev').onclick=()=>year(y-1,goHome);
  $('year-next').onclick=()=>year(y+1,goHome);
  const summary=$('year-summary');
  summary.replaceChildren();
  for(const [label,value] of [['Gym days',stats.visits],['Runs/walks',stats.runs],['Full weeks',stats.perfect],['XP earned',stats.xp]]){
    const item=document.createElement('div');
    const number=document.createElement('strong');
    number.textContent=value.toLocaleString('en-US');
    const caption=document.createElement('span');
    caption.textContent=label;
    item.append(number,caption);
    summary.append(item);
  }
  const best=document.createElement('p');
  best.textContent='Best streak: '+stats.best+(stats.best===1?' week':' weeks');
  summary.append(best);
  root.replaceChildren();
  stats.months.forEach((weeks,m)=>{
    const row=document.createElement('div');
    row.className='year-month';
    const name=document.createElement('strong');
    name.textContent=fmt(date(y,m,1),{month:'short'});
    row.append(name);
    for(const {start,checks,n} of weeks){
      const b=document.createElement('button');
      b.className='year-week';
      b.dataset.count=n;
      const end=add(start,6);
      const range=fmt(start)+' – '+fmt(end);
      if(key(start)===current)b.setAttribute('aria-current','week');
      const done=checks.map((v,i)=>v?names[i+1]:'').filter(Boolean);
      b.setAttribute('aria-label',range+', '+n+' of 3 gym days'+(done.length?': '+done.join(', '):''));
      b.title=range;
      const dayLabel=document.createElement('span');
      dayLabel.textContent=start.getMonth()===m?start.getDate():fmt(start);
      if(start.getMonth()!==m)dayLabel.className='cross-month';
      const marks=document.createElement('span');
      marks.className='day-marks';
      marks.setAttribute('aria-hidden','true');
      for(const v of checks){
        const mark=document.createElement('span');
        mark.className=v?'complete':'';
        marks.append(mark);
      }
      b.append(dayLabel,marks);
      b.onclick=()=>goHome(add(start,1));
      row.append(b);
    }
    root.append(row);
  });
  root.scrollTop=0;
}
