import {$,storage,today} from './core.js?v=20270102h';
import {loadRecords,refresh} from './app.js?v=20270102h';

loadRecords({},today());
const problems={
  'auth/operation-not-allowed':'Enable Anonymous in Firebase Authentication → Sign-in method.',
  'auth/configuration-not-found':'Check Firebase Authentication setup for gym-tracker-d0369.',
  'auth/invalid-api-key':'Check the Firebase web app configuration.',
  'auth/app-not-authorized':'Check the web app and API key restrictions for this site.',
  'auth/network-request-failed':'Firebase sign-in could not reach the server. Check the network and retry.',
  'auth/too-many-requests':'Firebase paused sign-in attempts. Wait before retrying.',
  'auth/web-storage-unsupported':'Use a regular browser tab with site storage enabled.',
  'auth/unauthorized-domain':'Check the site domain in Firebase Authentication settings.'
};
const show=msg=>{$('notice').textContent=$('cloud-status').textContent=msg};
let stage='Loading Firebase scripts';
const step=label=>{stage=label;show(label+'…')};
async function boot(){
  step(stage);
  try{
    const sync=await import('./firebase-sync.js?v=20270102h');
    await sync.connect(step);
  }catch(e){
    const raw=typeof e?.code==='string'?e.code.toLowerCase():'';
    const invalidKey=/api[-_ ]key[-_ ]not[-_ ]valid|invalid[-_ ]api[-_ ]key/.test(raw+' '+String(e?.message||'').toLowerCase());
    const code=invalidKey?'auth/invalid-api-key':/^(?:auth\/)?[a-z0-9-]{1,56}$/.test(raw)?raw:'';
    const hint=Object.prototype.hasOwnProperty.call(problems,code)?problems[code]:
      stage==='Loading Firebase scripts'?'Check that firebase-sync.js is uploaded and the Firebase SDK can load.':
      'Send the status from Settings to troubleshoot.';
    show(stage+' failed'+(code?' ('+code+')':'')+'. '+hint);
    storage.walletError=true;
    $('detail').inert=$('notes').disabled=true;
    refresh();
  }
}
boot();
