const {PDFDocument,StandardFonts,rgb}=require('pdf-lib');

exports.makePdf=async o=>{
const doc=await PDFDocument.create();
const page=doc.addPage([842,595]);
const font=await doc.embedFont(StandardFonts.TimesRoman);
const brown=rgb(.25,.20,.16);
const gold=rgb(.67,.53,.35);

page.drawRectangle({
x:0,y:0,width:842,height:595,color:rgb(.98,.96,.93)
});
page.drawRectangle({
x:22,y:22,width:798,height:551,
borderColor:gold,borderWidth:2
});

function clean(v){
return Array.from(String(v||'').replace(/\s+/g,' '))
.map(c=>{try{font.encodeText(c);return c}catch{return '?'}})
.join('');
}

function text(v,y,size,color=brown){
const s=clean(v);
while(font.widthOfTextAtSize(s,size)>740)size-=.5;
page.drawText(s,{
x:(842-font.widthOfTextAtSize(s,size))/2,
y,size,font,color
});
}

text('Bella Capture Photography',528,25,gold);
text('BON CADEAU',474,42);
text('Pour : '+o.recipient,414,23);
text('De la part de : '+o.giver,372,20);
text(o.session+' - '+o.package,325,24,gold);

let line='',y=280;
for(const c of clean(o.message)){
if(font.widthOfTextAtSize(line+c,12)>700){
text(line,y,12);y-=17;line='';
}
line+=c;
}
if(line)text(line,y,12);

text('Valable jusqu’au '+o.expiresAt,98,17);
text('Référence : '+o.code,72,13);
if(o.test)text('SPECIMEN - NON VALABLE',43,15,gold);
else text('bellacapturee@gmail.com',43,13);

return Buffer.from(await doc.save());
};
