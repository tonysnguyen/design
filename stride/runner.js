import {$,reducedMotion} from './core.js?v=20270102h';
import {trails} from './scenery.js?v=20270102h';
let stride,position,trailWeek,runnerX;
function stopRun(){
  if(stride!=null)cancelAnimationFrame(stride);
  stride=null;
}
function placeRunner(x){
  runnerX=x;
  $('runner').style.left=x/360*100+'%';
  trails.draw($('trail').getContext('2d'),trailWeek,x-3,Math.round((position-3)/99));
}
export function moveRunner(s,week){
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
// Angles from vertical for the thigh and shin, then shoe pitch from horizontal.
// Each leg follows the same cycle, half a stride apart.
const gait=[
  [29,0,-5], [9,-18,2], [-20,-39,18], [-34,-65,35],
  [-16,-94,48], [14,-94,32], [46,-69,18], [60,-39,8],
  [55,-17,-4], [38,5,-9], [29,0,-5]
];
const radians=degrees=>degrees*Math.PI/180;
function limbEnd([x,y],length,angle){
  return [x+length*Math.sin(radians(angle)),y+length*Math.cos(radians(angle))];
}
function legPose(phase,effort,far){
  const t=(phase+(far ? .5:0))%1*(gait.length-1),i=Math.floor(t);
  const rest=far?[-24,-23,2]:[23,15,-2];
  const [thigh,shin,pitch]=rest.map((angle,j)=>{
    const strideAngle=gait[i][j]+(gait[i+1][j]-gait[i][j])*(t-i);
    return angle+effort*(strideAngle-angle);
  });
  const hip=[far?-.32:.3,0];
  const knee=limbEnd(hip,3.12,thigh);
  const ankle=limbEnd(knee,3.04,shin);
  return {hip,knee,ankle,pitch};
}
function armPose(phase,effort,far){
  // The forward knee pairs with the opposite arm.
  const swing=Math.cos((phase-.26)*Math.PI*2)*(far?1:-1);
  const shoulder=[far?1.5:.35,-4.92];
  const upper=-8+effort*(-13+48*swing);
  const lower=32+effort*(54+39*swing);
  const elbow=limbEnd(shoulder,3.0,upper);
  const hand=limbEnd(elbow,2.55,lower);
  return {shoulder,elbow,hand};
}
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
  const legs=[legPose(phase,effort,false),legPose(phase,effort,true)];
  const lift=Math.max(effort*.7*Math.sin(2*Math.PI*(phase-.1))**2,
    ...legs.map(({ankle,pitch})=>{
      // Match the ball of the foot on push-off, the heel on landing.
      const angle=radians(pitch);
      const edge=pitch>0?1.6:-.5;
      const sole=ankle[1]+edge*Math.sin(angle)+.72*Math.cos(angle)+.21;
      return sole-6.65;
    }));
  c.fillStyle='#72442e55';c.beginPath();c.ellipse(11,19.3,5-lift,0.7,0,0,2*Math.PI);c.fill();
  if(reverse){c.translate(22,0);c.scale(-1,1)}
  c.translate(11,13-lift);
  const leg=far=>{
    const {hip,knee,ankle,pitch}=legs[far?1:0];
    const shorts=far?'#263b43':ink;
    const shade=far?'#d68b69':skin;
    limb(hip,knee,2.18,shorts);
    limb(knee,ankle,1.5,shade);
    c.save();
    c.translate(...ankle);
    c.rotate(radians(pitch));
    limb([-.35,.18],[1.45,.18],1.25,far?'#c24527':shirt);
    limb([-.5,.72],[1.6,.72],.42,'#fff8dc');
    c.restore();
  };
  const arm=far=>{
    const {shoulder,elbow,hand}=armPose(phase,effort,far);
    const color=far?'#d68b69':skin;
    limb(shoulder,elbow,1.65,color);
    limb(elbow,hand,1.42,color);
    limb(hand,hand,1.6,color);
    const cuff=shoulder.map((v,i)=>v+(elbow[i]-v)*.46);
    limb(shoulder,cuff,2.1,far?'#c24527':'#ee482c');
  };
  leg(true);arm(true);leg(false);
  limb([0,-1],[1,-5],3.55,shirt);
  block(-1.5,-1.2,3.4,2.1,ink);
  block(.7,-7,1.7,1.8,skin);
  // The ponytail hangs at rest. Its tip follows the runner's bounce a beat later.
  const sway=effort*Math.sin((phase-.17)*4*Math.PI);
  const tie=[-.15,-8.35];
  const bend=[-1.55-.7*effort,-7.65-.32*effort+.2*sway];
  const middle=[-1.95-1.65*effort,-5.85-1.2*effort+.5*sway];
  const tip=[-2.3-2.55*effort,-3.8-1.8*effort+.9*sway];
  limb(tie,bend,1.6,ink);
  limb(bend,middle,1.84,ink);
  limb(middle,tip,1.55,ink);
  block(-.5,-11,4.5,3,ink);block(.1,-11.55,3.4,.55,ink);
  block(.6,-9,3.5,2.6,skin);block(0,-9,1.4,1.5,ink);
  block(3,-8.8,.6,.65,ink);block(-.6,-9.8,4.9,.85,'#ffce69');
  arm(false);
}
reducedMotion.addEventListener('change',()=>{
  if(reducedMotion.matches&&position!=null){stopRun();placeRunner(position);drawRunner()}
});
