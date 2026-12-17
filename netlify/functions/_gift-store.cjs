const terms=require('../gift-terms.cjs');

exports.openStore=async event=>{
  const {connectLambda,getStore}=await import('@netlify/blobs');
  connectLambda(event);

  return getStore({
    name:'bella-gifts-test',
    region:'eu-central-1'
  });
};

exports.saveOrder=async(event,id,o,amount)=>{

  if(o.cgvAccepted!==true || o.cgvVersion!==terms.version){
    throw Error('Version des CGV invalide');
  }

  const store=await exports.openStore(event);

  await store.setJSON('orders/'+id,{
    session:o.session,
    package:o.package,
    name:o.name,
    giver:o.giver||o.name,
    email:o.email,
    recipient:o.recipient,
    recipientEmail:o.recipientEmail||'',
    send:o.send,
    message:o.message||'',
    amount,
    status:'pending',
    cgvAccepted:o.cgvAccepted,
    cgvVersion:o.cgvVersion,
    cgvAcceptedAt:o.cgvAcceptedAt,
    cgvHtml:terms.html,
    createdAt:new Date().toISOString(),
    test:true
  },{onlyIfNew:true});
};
