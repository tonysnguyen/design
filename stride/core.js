import {makeProgram} from './program.js?v=20270102g';
export const $=id=>document.getElementById(id), mayo='https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/', cardio=['Treadmill warm-up','20 min · Easy run or walk','Walk for 5 minutes, then jog or walk for 10 at a comfortable pace. Finish with 5 minutes of easy walking. A bike or elliptical works too.'];
export const plans={
1:['Legs & glutes',cardio,['Seated leg press','Legs · 1 light set','Set your feet shoulder-width apart. Push slowly without locking your knees. Keep knees tracking over your feet as you return. Start with a light load for 8 controlled reps.',mayo+'leg-press/vid-20084684'],['Dumbbell carry','Core · 2 × 20 seconds','Walk on a clear, level path with a light dumbbell in each hand. Stay tall and keep your shoulders relaxed. Rest between carries.']],
2:['Back & balance',cardio,['Seated row','Upper back · 1 light set','Sit tall and pull the handles towards your waist. Keep your torso steady. Slowly release. Try 8 smooth repetitions.',mayo+'seated-row/vid-20084688'],['BOSU balance','Balance · 2 × 15 seconds','Place the dome up beside a stable support. Hold on and step up with both feet. Keep your knees soft. If unsteady, do the same on the floor.','https://bosu.com/blogs/quick-hits/basic-balance']],
3:['Chest & mobility',cardio,['Chest press','Chest · 1 light set','Adjust the seat so the grips sit just below shoulder height. Press forward without locking elbows or arching your back. Return slowly. Try 8 easy reps.',mayo+'chest-press/vid-20084687'],['Hip & ankle mobility','Mobility · 5 min','Hold a stable support and gently rock each knee forward over the toes, heel down. Follow with small, slow standing hip circles on each side. Stay in a comfortable range.']]
};
export const run=['Easy run or walk','Optional · Any distance · +10 XP','Start and finish with an easy walk. Choose a pace that feels comfortable and take walking breaks as needed. Log time or distance in your notes.'];
// Keep the old run/walk in slot 0. One extra session, not one credit per lift.
export const weights=['Weight room','Optional · Any workout · +10 XP','Check this once for your strength session, whether or not you ran. Use the notes for exercises, sets or weights. Choose a demo below if you need a refresher.'];
export const {schedule,planFor,runFor}=makeProgram(plans,run);
export const labels=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], names=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const date=(y,m,d)=>new Date(y,m,d,12), today=()=>{const t=new Date();return date(t.getFullYear(),t.getMonth(),t.getDate())}, add=(d,n)=>date(d.getFullYear(),d.getMonth(),d.getDate()+n), day=d=>(d.getDay()+6)%7, monday=d=>add(d,-day(d)), key=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-'), fmt=(d,o={month:'short',day:'numeric'})=>d.toLocaleDateString('en-US',o);
export let data={},selected=today(),revision=0;
export const storage={};
export function selectDay(d){selected=d}
export function replaceData(records){data=records;revision++}
export function save(record,field='checks'){
  const id=key(selected);
  data[id]=record;
  revision++;
  storage.save?.(id,record,field);
}
export const earned=()=>Object.values(data).reduce((n,r)=>n+r.checks.filter(Boolean).length*10,0);
export const record=d=>data[key(d)]||{checks:[],note:''}, count=d=>record(d).checks.filter(Boolean).length, full=d=>plans[day(d)]?count(d)===3:count(d)>0, streak=w=>[1,2,3].filter(i=>full(add(w,i))).length;
let timer;
export function reward(msg){clearTimeout(timer);$('toast').textContent=msg;$('toast').classList.add('show');timer=setTimeout(()=>$('toast').classList.remove('show'),2100)}
export const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
export function hideReward(){clearTimeout(timer);$('toast').classList.remove('show')}
