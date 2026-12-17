const terms=require('../gift-terms.cjs');
const {getMode}=require('./_shared.cjs');

exports.openStore=async event=>{

const {connectLambda,getStore}=await import('@netlify/blobs');

connectLambda(event);

return getStore({
name:getMode()==='live'?'bella-gifts-live':'bella-gifts-test',
region:'eu-central-1',
consistency:'eventual'
});

};

exports.saveOrder=async(event,id,o,amount)=>{

if(o.cgvAccepted!==true||o.cgvVersion!==terms.version){
throw Error('Version des CGV invalide');
}

const test=getMode()==='sandbox';
const store=await exports.openStore(event);

const saved=await store.setJSON('orders/'+id,{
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
test
},{onlyIfNew:true});

if(!saved.modified)
throw Error('Commande déjà enregistrée');

};
