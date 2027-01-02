// Match the exact purchase, including older records that predate receipt IDs.
export function newReceipt(name,cost){
  return {name,cost,date:new Date().toISOString(),id:crypto.randomUUID()};
}
export function undoPurchase(wallet,entry){
  const i=wallet.history.findIndex(r=>r.id===entry.id && r.name===entry.name &&
    r.cost===entry.cost && r.date===entry.date);
  if(i<0)throw Error('This purchase is no longer in your history.');
  if(!Number.isSafeInteger(entry.cost)||entry.cost<=0||entry.cost>wallet.spent)
    throw Error('The balance changed. Check your purchase history.');
  const history=wallet.history.slice();
  history.splice(i,1);
  return {spent:wallet.spent-entry.cost,history};
}
