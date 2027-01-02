import {$,selected,add,monday,replaceData,hideReward} from './core.js?v=20270102h';
import {render,show,checkDate,clearBurst,cancelFinish} from './home.js?v=20270102h';
import {stopGuideVideo} from './technique.js?v=20270102h';
import {year} from './year.js?v=20270102h';
import {journal} from './journal.js?v=20270102h';
import {shop,settleReceipt} from './store.js?v=20270102h';
const tabs=[...document.querySelectorAll('.bottom-bar button')];
let activePage='home';
function navigate(id){
  if(id===activePage)return;
  hideReward();
  cancelFinish();
  clearBurst();
  stopGuideVideo();
  settleReceipt();
  activePage=id;
  for(const tab of tabs){
    const page=tab.getAttribute('aria-controls');
    $(page).hidden=page!==id;
    if(page===id)tab.setAttribute('aria-current','page');
    else tab.removeAttribute('aria-current');
  }
  document.querySelector('.hero').hidden=id!=='home';
  if(id==='home')checkDate();
  if(id==='log')year(add(monday(selected),3).getFullYear(),goHome);
  if(id==='journal')journal(goHome);
  if(id==='shop')shop(true);

}
export function goHome(d){
  navigate('home');
  if(d)show(d)
}
for(const tab of tabs)tab.onclick=()=>navigate(tab.getAttribute('aria-controls'));

export function refresh(){
  if(activePage==='shop')shop();
  if(activePage==='journal')journal(goHome);
  if(activePage==='log')year(add(monday(selected),3).getFullYear(),goHome);
}
export function loadRecords(records,initialDate){
  replaceData(records);
  if(initialDate)show(initialDate);
  else if(document.activeElement!==$("notes")||$("home").hidden)render();
  refresh();
}
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&activePage==='home')checkDate();
});
