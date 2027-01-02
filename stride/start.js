import {$,storage,today} from './core.js';
import {loadRecords,refresh} from './app.js';
loadRecords({},today());
import('./firebase-sync.js').then(m=>m.connect()).catch(()=>{
  storage.walletError=true;
  $('cloud-status').textContent=$('notice').textContent='Firebase unavailable. Check your connection and reload.';
  refresh();
});
