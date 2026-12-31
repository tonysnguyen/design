// Coordinates are percentages on the local Robinson projection, not GPS fixes.
// Vietnam and Japan are approximate region markers.
const places = [
 {name:'De Anza College', location:'Cupertino, California', pos:[18.5126,30.6268], years:[2005], story:'Junior college'},
 {name:'Paris', location:'France', pos:[50.5686,22.2061], years:[2007], story:'Study abroad'},
 {name:'London', location:'England, United Kingdom', pos:[49.9696,20.3116], years:[2007], story:'Study abroad'},
 {name:'San José State University', location:'San Jose, California', pos:[18.5571,30.615], years:[2009], story:'College'},
 {name:'Vietnam', location:'Southeast Asia', pos:[79.4445,46.2091], years:[2010,2017,2019], story:'Study abroad',
  stories:{2017:"Amy’s first time in Vietnam",2019:"Tony and Amy’s proposal with James Kang"}},
 {name:'Japan', location:'East Asia', pos:[85.8085,31.6004], years:[2012], story:''},
 {name:'San Francisco', location:'California', pos:[18.481,30.2905], years:[2013], story:'Work at Zynga'},
 {name:'Miami', location:'Florida', pos:[28.4712,39.1728], years:[2015], story:'Work at Shiver Entertainment. Discovered Muay Thai.'},
 {name:'Huntington Beach', location:'California', pos:[19.0908,33.3299], years:[2016], story:'Work, friends and Muay Thai'},
 {name:'Koh Phangan', location:'Thailand', pos:[77.5266,51.0262], years:[2023,2024,2026], story:'Muay Thai training'},
 {name:'Bothell, WA', location:'United States', pos:[20.2439, 22.9863], years:[2022], story:''}
];
const trips=places.flatMap(place=>place.years.map(year=>({place,year}))).sort((a,b)=>a.year-b.year);
const $=id=>document.getElementById(id);
const map=document.querySelector('.world'), pins=$('pins'), menu=$('places');
let selected=0, activePin=null;
function button(label,action){
 const b=document.createElement('button');
 b.type='button';b.textContent=label;b.onclick=action;
 return b;
}
function closeMenu(restore=false){
 if(activePin){
  activePin.setAttribute('aria-expanded','false');
  if(restore)activePin.focus({preventScroll:true});
 }
 activePin=null;
 menu.hidden=true;
}
function select(index,scroll=false){
 closeMenu();
 selected=(index+trips.length)%trips.length;
 const {place,year}=trips[selected];
 $('destination').textContent=place.name;
 $('location').textContent=place.location;
 const story=place.stories?.[year] ?? place.story;
 $('memory').textContent=story;
 $('memory').hidden=!story;
 $('visits').replaceChildren(...place.years.map(y=>{
  const b=button(y,()=>select(trips.findIndex(t=>t.place===place&&t.year===y)));
  b.setAttribute('aria-pressed',String(y===year));
  return b;
 }));
 for(const [i,b] of Array.from($('journeys').children).entries())b.setAttribute('aria-pressed',String(i===selected));
 for(const pin of pins.children)pin.classList.toggle('active',pin.place===place);
 if(scroll)document.querySelector('.adventure').scrollIntoView({block:'nearest',behavior:'auto'});
}
function showGroup(pin,nearby){
 if(pin===activePin){closeMenu(true);return}
 closeMenu();
 activePin=pin;
 pin.setAttribute('aria-expanded','true');
 menu.replaceChildren(...nearby.map(place=>{
  const b=button(place.name,()=>{
   const i=trips.findIndex(t=>t.place===place);
   closeMenu(true);
   select(i,true);
  });
  const yr=document.createElement('span');yr.textContent=place.years.join(' · ');b.append(yr);
  return b;
 }));
 menu.hidden=false;
 const w=map.clientWidth, h=map.clientHeight;
 const x=pin.offsetLeft, y=pin.offsetTop;
 menu.style.left=Math.max(0,Math.min(w-menu.offsetWidth,x-menu.offsetWidth/2))+'px';
 menu.style.top=(y+25+menu.offsetHeight<=h?y+25:Math.max(0,y-menu.offsetHeight-25))+'px';
 menu.firstElementChild.focus({preventScroll:true});
}
// Keep every dot at its projected position. Only disambiguate the tap, never the map.
function selectPin(pin,event){
 const go=()=>select(trips.findIndex(t=>t.place===pin.place),true);
 if(!event.detail){go();return} // Keyboard and assistive technology target one named pin.
 const radius=event.pointerType==='touch'?19:6;
 const x=event.clientX,y=event.clientY;
 const hits=Array.from(pins.children,b=>{
  const r=b.getBoundingClientRect();
  return {b,d:Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)};
 }).sort((a,b)=>a.d-b.d);
 const closest=hits[0];
 const nearby=hits.filter(h=>h.d<=closest.d+radius && h.d<=24).map(h=>h.b.place);
 if(nearby.length>1)showGroup(closest.b,nearby);
 else select(trips.findIndex(t=>t.place===closest.b.place),true);
}
pins.replaceChildren(...places.map(place=>{
 const pin=button('',event=>selectPin(pin,event));
 pin.place=place;
 pin.className='pin';
 pin.title=place.name;
 pin.setAttribute('aria-label',place.name);
 pin.setAttribute('aria-controls','places');
 pin.style.left=place.pos[0]+'%';
 pin.style.top=place.pos[1]+'%';
 return pin;
}));
$('range').textContent=trips[0].year+' – '+trips.at(-1).year;
trips.forEach(({place,year},i)=>{
 const b=button('',()=>select(i,true));
 const date=document.createElement('span');date.textContent=year;
 const label=document.createElement('strong');label.textContent=place.name;
 b.append(date,label);$('journeys').append(b);
});
$('previous').onclick=()=>select(selected-1);
$('next').onclick=()=>select(selected+1);
document.addEventListener('pointerdown',e=>{
 if(activePin&&!menu.contains(e.target)&&!pins.contains(e.target))closeMenu();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&activePin)closeMenu(true);
});
document.addEventListener('focusin',e=>{
 if(activePin&&!menu.contains(e.target)&&!activePin.contains(e.target))closeMenu();
});
select(0);
new ResizeObserver(()=>closeMenu()).observe(map);
