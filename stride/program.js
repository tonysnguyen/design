// Local calendar weeks, not a rolling offset from today. Existing day records
// retain their slot meanings across reloads, profile switches and time changes.
const start = Date.UTC(2027,0,4);
const weekMs = 7*86400000;
export const startDate = () => new Date(2027,0,4,12);
export const weekNumber = d => {
  const n = 1 + Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-start)/weekMs);
  return n>=1 && n<=13 ? n : 0;
};
const curl = ['Seated leg curl','Hamstrings · 1 × 8','Line up your knees with the machine pivot. With the pad behind your lower legs and your thighs supported, bend your knees slowly. Keep your hips on the seat and let the pad return gently.'];
const calf = ['Standing calf raise','Calves · 1 × 8','Stand on level ground with both feet hip-width apart. Hold a stable rail, rise slowly onto the balls of both feet, then lower your heels to the ground.'];
const pull = ['Lat pulldown','Back · 1 × 8','Secure your thighs beneath the pads. Keep your chest up and bring the bar toward your upper chest, elbows pointing down. Let the bar rise slowly without swinging.'];
const bridge = ['Glute bridge','Glutes · 1 × 8','Lie on your back with your knees bent and feet flat. Press through your feet and lift your hips until your shoulders, hips and knees line up. Lower slowly without arching your back.'];
const step = ['Low step-up','Legs · 1 × 5 per side','Use a low, stable step with a rail nearby. Place one whole foot on the step. Stand up through that foot, then slowly lower the other foot to the floor. Switch sides.'];
const bird = ['Bird dog','Core · 1 × 5 per side','Start on hands and knees. Reach one arm forward and the opposite leg back, keeping your hips level. Pause briefly, return to the mat and switch sides. Try one limb at a time if needed.'];
const extension = ['Leg extension','Quads · 1 × 8','Sit with your back supported and knees aligned with the machine pivot. Set the pad on the front of your shins just above your ankles. Slowly straighten your knees without locking them, then lower.'];
const wall = ['Wall push-up','Chest · 1 × 8','Place both hands on a sturdy wall at shoulder height. Step back and keep your body straight. Bend your elbows to bring your chest toward the wall, then push away. Stand closer to make it easier.'];
export const extraExercises=[curl,calf,pull,bridge,step,bird,extension,wall];

// Tu: legs, We: back and stability, Th: pushing and mobility.
// Every session keeps the same 20-minute warm-up and two exercise slots.
export function makeProgram(base,run){
  const [,warm,press,carry]=base[1];
  const [,,row,balance]=base[2];
  const [,,chest,mobility]=base[3];
  const leg = (name,a,b) => [name,warm,a,b];
  const back = (a,b) => ['Back & stability',warm,a,b];
  const push = (a,b) => ['Chest & mobility',warm,a,b];
  const set = ([name,desc,tip,link],dose) => [name,desc.split(' · ')[0]+' · '+dose,tip,link];
  const machine = (item,reps) => set(item,'1 × '+reps);
  const side = (item,reps) => set(item,'1 × '+reps+' per side');
  const easy = x => machine(x,6);
  const rowDay = base[2], chestDay = base[3];
  const session = (phase,minutes,tue,wed,thu) => ({phase,minutes,days:{1:tue,2:wed,3:thu}});
  const schedule=[
    session('Basics',15,base[1],rowDay,chestDay),
    session('Basics',15,leg('Legs & calves',curl,calf),rowDay,chestDay),
    session('Basics',18,leg('Legs & glutes',press,bridge),back(pull,balance),chestDay),
    session('Basics',15,leg('Legs & calves',easy(curl),easy(calf)),back(easy(row),set(balance,'1 × 15 sec')),push(easy(chest),mobility)),
    session('Strength',18,leg('Legs & glutes',extension,bridge),back(row,bird),push(wall,mobility)),
    session('Strength',20,leg('Legs & calves',curl,machine(calf,10)),back(pull,bird),chestDay),
    session('Strength',20,leg('Legs & balance',press,step),back(row,balance),push(wall,mobility)),
    session('Strength',15,leg('Legs & glutes',easy(press),easy(bridge)),back(easy(pull),side(bird,4)),push(easy(wall),mobility)),
    session('Steady runs',20,leg('Legs & calves',machine(curl,10),machine(calf,10)),back(machine(row,10),side(bird,6)),push(machine(chest,10),mobility)),
    session('Steady runs',22,leg('Legs & balance',machine(press,10),side(step,6)),back(machine(pull,10),balance),push(machine(wall,10),mobility)),
    session('Steady runs',22,leg('Legs & glutes',machine(extension,10),machine(bridge,10)),back(row,set(carry,'2 × 20 sec')),chestDay),
    session('Steady runs',18,leg('Legs & calves',easy(curl),easy(calf)),back(easy(pull),side(bird,4)),push(easy(wall),mobility)),
    session('Steady runs',25,leg('Legs & balance',machine(press,10),side(step,6)),back(machine(row,10),balance),push(machine(chest,10),mobility))
  ];
  const planFor = (d,i) => schedule[weekNumber(d)-1]?.days[i] ?? base[i];
  const runFor = (d,i) => {
    const week=schedule[weekNumber(d)-1];
    if(!week||i<5)return run;
    const minutes=week.minutes;
    return [run[0],'Optional · '+minutes+' min · +10 XP',
      'Choose one weekend day if you feel rested. Walk for 5 minutes, then alternate easy jogging and walking for '+(minutes-10)+' minutes. Finish with a 5-minute walk. Keep the pace conversational, or walk the whole time. Shorten it if needed.'];
  };
  return {schedule,planFor,runFor};
}
