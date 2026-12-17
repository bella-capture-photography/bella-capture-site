const {randomUUID,createHash}=require('node:crypto');

exports.handler=async event=>{
const reply=(statusCode,body)=>({
statusCode,
headers:{'Content-Type':'application/json','Cache-Control':'no-store'},
body:JSON.stringify(body)
});

if(event.httpMethod!=='POST')
return reply(405,{error:'Méthode refusée'});

try{

if((event.body||'').length>12000)
return reply(400,{error:'Demande trop longue'});

const data=JSON.parse(event.body||'{}');
const nom=String(data.nom||'').trim();
const email=String(data.email||'').trim().toLowerCase();
const date=String(data.date||'');
const commande=String(data.commande||'').trim();
const prestation=String(data.p
