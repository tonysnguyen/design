import {$,data,date,fmt,revision} from './core.js?v=20270102g';
let rendered=-1;
export function journal(goHome){
  if(rendered===revision)return;
  rendered=revision;
  const root=$('journal-content');
  root.replaceChildren();
  for(const [k,r] of Object.entries(data).sort((a,b)=>b[0].localeCompare(a[0]))){
    if(!r.note?.trim())continue;
    const [y,m,d]=k.split('-').map(Number),entry=date(y,m-1,d);
    const b=document.createElement('button');
    b.className='reward-item';
    b.textContent=fmt(entry,{weekday:'short',month:'short',day:'numeric',year:'numeric'});
    const p=document.createElement('p');
    p.textContent=r.note;
    b.append(p);
    b.onclick=()=>{goHome(entry);$('notes').focus()};
    root.append(b);
  }
  if(!root.children.length)root.textContent='No notes yet. Add one to a workout on Home.';
}
