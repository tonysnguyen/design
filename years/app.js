const $=s=>document.querySelector(s);
const isHome=document.body.dataset.section==='homes';
const photoRoot='photos/'+document.body.dataset.section+'/';
const yearOf=value=>typeof value==='string'&&/^\d{4}/.test(value)?Number(value.slice(0,4)):null;
const records=isHome?homes.map(h=>({
 ...h,name:[h.address,h.unit].filter(Boolean).join(' · ')||h.folder,
 short:h.short||h.folder,photos:h.photos||[],
 start:h.start??yearOf(h.moveIn),end:h.end??yearOf(h.moveOut),owned:h.current===true
})):cars;
const stage=$('#stage'),chart=$('#chart'),chooser=$('#chooser'),viewer=$('#viewer');
const thisYear=new Date().getFullYear();
const endYear=c=>c.owned?thisYear:c.end;
const dated=c=>Number.isInteger(c.start)&&Number.isInteger(endYear(c))&&c.start<=endYear(c);
const periods=records.filter(c=>Number.isInteger(c.start)||Number.isInteger(c.end));
const first=periods.length?Math.min(...periods.map(c=>c.start??c.end)):null;
const last=periods.length?Math.max(...periods.map(c=>endYear(c)??c.start)):null;
const money=n=>n==null?'':'$'+n.toLocaleString('en-US'),miles=n=>n==null?'':n.toLocaleString('en-US')+' mi';
const url=(c,f)=>photoRoot+encodeURIComponent(c.folder)+'/'+encodeURIComponent(f);

const btn=(label,cl,fn,txt='')=>{const b=document.createElement('button');b.className=cl;b.setAttribute('aria-label',label);b.textContent=txt;b.onclick=fn;return b};
const pic=(c,f,small=false)=>{
 if(!f){
  const placeholder=document.createElement('span');
  placeholder.className='no-photo';
  placeholder.textContent=c.name;
  return placeholder;
 }
 const im=new Image();im.src=small&&c.thumbnails?photoRoot+encodeURIComponent(c.folder)+'/thumbs/'+(f||c.photos[0]).replace(/\.webp$/,'.jpg'):url(c,f);im.loading=small?'lazy':'eager';im.alt=c.name;im.draggable=false;return im};
const views=$('#views');
const entryLabel=c=>isHome?[c.name,c.visit].filter(Boolean).join(', '):c.folder;
function album(c){
 const selected=((isHome?c.preview:previews[c.folder])||[]).map(n=>n-1).filter(i=>c.photos[i]);
 return selected.length?selected:c.photos.map((_,i)=>i).slice(0,6);
}
function showView(index){
 const c=records[current];
 const slide=$('.slide[data-pos="0"]');
 slide.dataset.photo=index;
 const image=slide.querySelector('img');
 image.alt=c.name+' photo '+(index+1);
 image.src=url(c,c.photos[index]);
 for(const thumb of views.children)thumb.setAttribute('aria-pressed',Number(thumb.dataset.photo)===index);
}
function showAlbum(c){
 const photos=album(c);
 views.hidden=photos.length<2;
 views.replaceChildren(...photos.map(index=>{
  const thumb=btn('Show '+c.name+' photo '+(index+1),'view',()=>showView(index));
  thumb.dataset.photo=index;
  thumb.append(pic(c,c.photos[index],true));
  return thumb;
 }));
 if(photos.length)showView(photos[0]);
}
let current=0,year=first,drag=null;
const cycle=n=>(n+records.length)%records.length;
// Use calendar dates for complete records. Year-only ranges are estimates.
function stayLength(c){
 if(!c.moveIn||(!c.moveOut&&!c.owned)){
  return dated(c)?'About '+(endYear(c)-c.start)+' '+(endYear(c)-c.start===1?'year':'years'):'';
 }
 const today=new Date();
 const start=new Date(c.moveIn+'T00:00:00Z');
 const end=c.owned?new Date(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())):new Date(c.moveOut+'T00:00:00Z');
 if(end<start)return '';
 let months=(end.getUTCFullYear()-start.getUTCFullYear())*12+end.getUTCMonth()-start.getUTCMonth();
 const anniversary=n=>{
  const m=start.getUTCMonth()+n;
  const day=Math.min(start.getUTCDate(),new Date(Date.UTC(start.getUTCFullYear(),m+1,0)).getUTCDate());
  return Date.UTC(start.getUTCFullYear(),m,day);
 };
 if(anniversary(months)>end)months--;
 const days=(end-anniversary(months))/86400000;
 const units=[Math.floor(months/12),months%12,days];
 return units.map((n,i)=>n?n+' '+['year','month','day'][i]+(n===1?'':'s'):'').filter(Boolean).join(', ');
}
function pick(i,y){
 current=cycle(i);const c=records[current];year=y??c.start??c.end;
 $('.hero h1').replaceChildren(Object.assign(document.createElement('span'),{textContent:c.model||''}),document.createTextNode(c.name));
 if(isHome&&c.city)$('.hero h1').append(Object.assign(document.createElement('small'),{textContent:[c.city,c.visit].filter(Boolean).join(' · ')}));
 $('#years').textContent=dated(c)?c.start+' – '+(c.owned?'Present':c.end):c.end?(isHome?'Moved out ':c.loss?'Totaled ':'Sold ')+c.end:c.start?(isHome?'Moved in ':'Purchased ')+c.start:'';
 $('#status').textContent=c.owned?'Current':isHome?(c.end?'Past rental':''):c.loss?'Totaled':c.totaled?'Sold · Totaled':c.trade?'Traded in':c.end?'Sold':'';
 $('#review').hidden=!c.note;
 $('#review').textContent=c.note||'';
 const date=(iso,year)=>{
  if(!iso)return year??'';
  if(/^\d{4}-\d{2}$/.test(iso))return new Date(iso).toLocaleDateString('en-US',{year:'numeric',month:'long',timeZone:'UTC'});
  return new Date(iso+'T12:00:00').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'});
 };
 const field=(label,value)=>{
  const row=document.createElement('div');row.className='row';
  row.append(Object.assign(document.createElement('span'),{textContent:label}),Object.assign(document.createElement('strong'),{textContent:value??''}));
  return row;
 };
 const column=(title,amount,items)=>{
  const col=document.createElement('div');col.className='column';
  col.append(Object.assign(document.createElement('h3'),{textContent:title}));
  if(amount!=null)col.append(Object.assign(document.createElement('b'),{textContent:money(amount)}));
  for(const item of items)col.append(field(...item));
  return col;
 };
 if(isHome){
  const occupancy=[['Move-in',date(c.moveIn,c.start)],['Move-out',c.owned?'Present':date(c.moveOut,c.end)],['Time lived here',stayLength(c)]].filter(([,value])=>value!=='');
  const costs=[['Starting rent',money(c.rentStart)],[(c.owned?'Current':'Final')+' rent',money(c.rentEnd)],['Monthly rent',money(c.rent)],['Deposit',money(c.deposit)]].filter(([,value])=>value);
  const property=[['Type',c.type],['Bedrooms',c.beds],['Bathrooms',c.baths],['Size',c.sqft!=null?c.sqft.toLocaleString('en-US')+' sq ft':null],...(c.details||[])].filter(([,v])=>v!=null&&v!=='');
  const info=$('#info');
  info.replaceChildren(column('Residency',null,occupancy));
  if(c.roommates?.length){
   const people=c.roommates.map(name=>[name,c.shares?.[name]!=null?money(c.shares[name])+'/mo':'']);
   const shared=column('Roommates',null,people);
   shared.classList.add('roommates');
   if(!c.shares&&!costs.length)shared.append(Object.assign(document.createElement('p'),{textContent:'Rent and individual shares not listed.'}));
   info.append(shared);
  }
  if(costs.length){
   const rents=column('Monthly rent',null,costs);
   if(c.otherAmount!=null)rents.append(Object.assign(document.createElement('p'),{textContent:'The sheet also lists '+money(c.otherAmount)+' without a label.'}));
   info.append(rents);
  }
  if(property.length)info.append(column('Property',null,property));
  info.style.setProperty('--columns',info.childElementCount);
  const landlord=c.landlord;
  $('#specs').open=false;
  $('#specs').hidden=!landlord;
  const contacts=[['Name',landlord?.name],['Phone',landlord?.phone],['Email',landlord?.email]].filter(([,v])=>v);
  $('#specList').replaceChildren(...contacts.map(([label,value])=>{
   const row=field(label,value);
   if(label!=='Name'){
    const link=document.createElement('a');
    link.href=label==='Phone'?'tel:+1'+value.replace(/\D/g,''):'mailto:'+value;
    link.textContent=value;
    row.querySelector('strong').replaceChildren(link);
   }
   return row;
  }));
 }else{
 const purchaseRows=[['Date',date(c.purchase,c.start)],['Odometer',miles(c.inMiles)]];
 const bought=column('Purchased',c.bought,purchaseRows);
 const finalRows=[['Date',date(c.loss||c.sale,c.end)],['Odometer',miles(c.outMiles)]];
 if(c.buyer)finalRows.push([c.trade?'Dealer':'Sold to',c.buyer]);
 if(c.recordDate)finalRows.push(['Record date',date(c.recordDate)]);
 const finalTitle=c.loss?'Total loss':c.trade?'Trade-in':'Sold';
 const summary=document.createElement('div');summary.className='summary';
 const distance=c.outMiles==null||c.inMiles==null?null:c.outMiles-c.inMiles;
 const duration=c.purchase&&c.loss?Math.floor((Date.parse(c.loss)-Date.parse(c.purchase))/86400000):null;
 summary.append(field('Time owned',duration==null?'':duration.toLocaleString('en-US')+' days'),field('Miles driven',miles(distance)),field('Where you lived',c.places.join(' · ')));
 if(c.owned){
  const service=(c.serviceHistory||[]).map(([when,event])=>[event+(when===c.engineInstalled&&c.replacementMiles!=null?' · '+miles(c.replacementMiles):''),date(when)]);
  if(c.replacement)service.push(['New motor',date(c.replacement)],['Odometer',miles(c.replacementMiles)]);
  if(c.nextService)service.push(['Next service (listed)',miles(c.nextService)]);
  $('#info').replaceChildren(bought,service.length?column('Service history',null,service):summary);
 }else $('#info').replaceChildren(bought,column(finalTitle,c.sold,finalRows),summary);
 $('#info').classList.toggle('current',!!c.owned);
 $('#info').classList.toggle('milestones',!!c.serviceHistory?.length);
 const specifications=[
  ['Version',c.version],['Engine',c.engine],['Engine details',c.motor],['Horsepower',c.power?c.power+' hp':null],
  ['Oil',c.oil],['Oil capacity',c.capacity?c.capacity+' qt':null],['Filter',c.filter],['Bolt pattern',c.bolt],
  ['Wheels',c.wheels],['Tires',c.tires],['Tire pressure',c.pressure],['Spring rate',c.springs],
  ['VIN'+(c.vinCheck?' (verify)':''),c.vin],['License plate',c.plate]
 ].filter(([,value])=>value);
 const oldRecords=c.recordNotes||[];
 $('#specs').hidden=!specifications.length&&!oldRecords.length;
 $('#specs').open=false;
 const specList=$('#specList');
 specList.replaceChildren(...specifications.map(item=>field(...item)));
 if(oldRecords.length){
  const title=document.createElement('h3');
  title.textContent='Historical records';
  title.className='record-title';
  specList.append(title,...oldRecords.map(item=>field(...item)));
 }
 }
 for(const b of document.querySelectorAll('[data-car]'))b.setAttribute('aria-pressed',Number(b.dataset.car)===current);
 for(const b of document.querySelectorAll('[data-year]'))b.setAttribute('aria-pressed',Number(b.dataset.year)===year);
 for(const b of document.querySelectorAll('.slide')){
 const d=cycle(Number(b.dataset.car)-current);
 const item=records[Number(b.dataset.car)];
 b.setAttribute('aria-label',(d===0&&item.photos.length?'View photos of ':'Select ')+(isHome?entryLabel(item):item.name));
 b.dataset.pos=d===0?0:d===records.length-1?-1:d===1?1:2;
 b.classList.toggle('has-photo',!!item.photos.length);
 if(d!==0){
  const car=item, coverIndex=album(car)[0];
  if(car.photos[coverIndex])b.querySelector('img').src=url(car,car.photos[coverIndex]);
 }
 b.tabIndex=d===2?-1:0; b.setAttribute('aria-hidden',String(d===2));
 }
 const sc=$('.years');const tick=$('[data-year="'+year+'"]');
 if(tick)sc.scrollTo({left:tick.offsetLeft-sc.clientWidth/2+tick.offsetWidth/2,behavior:'auto'});
 showAlbum(c);
 gallery();
}
let photoIndex=0;
function openPhoto(i){
 const c=records[current];
 photoIndex=(i+c.photos.length)%c.photos.length;
 const img=viewer.querySelector('img');
 img.src=url(c,c.photos[photoIndex]);
 img.alt=c.name+' photo '+(photoIndex+1);
 $('#position').textContent=(photoIndex+1)+' / '+c.photos.length;
 $('.view-nav').hidden=c.photos.length<2;
 if(!viewer.open)viewer.showModal();
}
$('#prev').onclick=()=>openPhoto(photoIndex-1);
$('#next').onclick=()=>openPhoto(photoIndex+1);
viewer.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();openPhoto(photoIndex+(e.key==='ArrowLeft'?-1:1));
 }
});
function gallery(){
 $('#count').textContent=records[current].photos.length;
 const c=records[current];$('#gallery').hidden=!c.photos.length;
 $('#photos').replaceChildren(...c.photos.map((f,i)=>{
 const b=btn(c.name+' photo '+(i+1),'photo',()=>openPhoto(i));b.append(pic(c,f,true));return b}));
}
const inYear=(c,y)=>dated(c)?c.start<=y&&y<=endYear(c):c.end===y||c.start===y;
function selectYear(y){
 const matches=records.map((c,i)=>inYear(c,y)?i:-1).filter(i=>i>=0);
 if(matches.length)pick(matches.includes(current)?current:matches[0],y);
}
function init(){
 if(!records.length){
  if(isHome)$('.empty').hidden=false;
  return;
 }
 $('main').hidden=false;
 $('#all').hidden=records.length===1;
 $('.paging').hidden=records.length===1;
 document.querySelectorAll('.step').forEach(b=>b.hidden=records.length===1);
 $('.timeline').hidden=!periods.length&&records.length===1;
 const sc=document.createElement('div');sc.className='years';
const tracks=document.createElement('div');tracks.className='tracks';
const labels=document.createElement('div');labels.className='labels';
if(periods.length){
 chart.append(labels,sc);
 const key=document.createElement('div');key.className='key';
 key.innerHTML=isHome?'<span class="range">Rental period</span>'+(periods.some(c=>!dated(c))?'<span class="point">Move-in or move-out only</span>':''):'<span class="range">Ownership period</span><span class="point">Sale or total loss only</span>';
 chart.after(key);
}
sc.append(tracks);
const axis=document.createElement('div');axis.className='axis';tracks.append(axis);
tracks.style.setProperty('--count',last-first+1);
for(let y=first;periods.length&&y<=last;y++){
 const t=btn('Year '+y,'tick',()=>selectYear(y),y);t.dataset.year=y;t.disabled=!records.some(c=>inYear(c,y));axis.append(t);
}
const setRecord=(b,i)=>{b.dataset.car=i;return b};
records.forEach((c,i)=>{
 const coverPhoto=c.photos[album(c)[0]];
 const slide=setRecord(btn('Select '+c.name,'slide',()=>i===current&&c.photos.length?openPhoto(Number(slide.dataset.photo)):pick(i)),i);slide.append(pic(c,coverPhoto));stage.append(slide);
 const dot=setRecord(btn(entryLabel(c),'dot',()=>pick(i)),i);$('#dots').append(dot);
 const choice=setRecord(btn(entryLabel(c),'choice',()=>{chooser.close();pick(i)}),i);if(coverPhoto)choice.append(pic(c,coverPhoto,true));
 choice.append(Object.assign(document.createElement('span'),{textContent:[c.model,c.name].filter(Boolean).join(' ')}));
 if(isHome)choice.append(Object.assign(document.createElement('small'),{textContent:dated(c)?c.start+' – '+(c.owned?'Present':c.end):c.start??c.end??''}));
 $('#choices').append(choice);
 if(!periods.includes(c))return;
 const from=c.start??c.end;
 const to=endYear(c)??from;
 const description=dated(c)?from+' to '+(c.owned?'present':to):(isHome?(c.start?'moved in ':'moved out '):c.loss?'totaled ':'sold ')+to;
 labels.append(setRecord(btn(entryLabel(c),'label',()=>pick(i),c.short),i));
 const track=document.createElement('div');track.className='track';tracks.append(track);
 const bar=setRecord(btn((isHome?entryLabel(c):c.name)+', '+description,'bar'+(dated(c)?'':' event'),()=>pick(i)),i);
 bar.style.left=(from-first+.5)/(last-first+1)*100+'%';bar.style.width=(to-from)/(last-first+1)*100+'%';track.append(bar);
});
 $('#previousCar').onclick=()=>pick(current-1);
 $('#nextCar').onclick=()=>pick(current+1);
$('#all').onclick=()=>chooser.showModal();
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
stage.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();pick(current+(e.key==='ArrowLeft'?-1:1));stage.focus()}};
stage.onpointerdown=e=>{if(e.isPrimary&&e.button===0)drag=e.clientX};
stage.onpointercancel=()=>drag=null;
let swiped=false;
stage.onpointerup=e=>{if(drag===null)return;const dx=e.clientX-drag;drag=null;if(Math.abs(dx)>35){swiped=true;pick(current+(dx<0?1:-1));setTimeout(()=>swiped=false,350)}};
stage.addEventListener('click',e=>{if(swiped&&e.detail){e.stopImmediatePropagation();swiped=false}},true);
pick(0);
loadPhotos();
}
// On public GitHub Pages discover images in each record folder.
// Explicit photo lists take priority, including for offline use.
async function loadPhotos(){
 if(!location.hostname.endsWith('.github.io'))return;
 const owner=location.hostname.split('.')[0];
 const repo=location.pathname.split('/')[1]||location.hostname;
 try{
 const response=await fetch('https://api.github.com/repos/'+encodeURIComponent(owner)+'/'+encodeURIComponent(repo)+'/git/trees/HEAD?recursive=1');
 if(!response.ok)return;
 const data=await response.json();
 if(!Array.isArray(data.tree)||data.truncated)return;
 records.forEach((c,i)=>{
 if(c.photos.length)return;
 const dir=photoRoot+c.folder+'/';
 const photos=data.tree.filter(item=>item.type==='blob'&&item.path.startsWith(dir)).map(item=>item.path.slice(dir.length)).filter(f=>!f.includes('/')&&/\.(jpg|jpeg|png|webp|avif)$/i.test(f)&&f!=='cover.webp').sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 if(!photos.length)return;
 c.photos=photos;
 const f=c.photos[album(c)[0]];
 const slide=$('.slide[data-car="'+i+'"]');
 slide.replaceChildren(pic(c,f));slide.classList.add('has-photo');
 $('.choice[data-car="'+i+'"]').prepend(pic(c,f,true));
 });
 showAlbum(records[current]);
 gallery();
 }catch{}
}
init();
