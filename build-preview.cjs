const fs=require('fs');
let html=fs.readFileSync('index.html','utf8');
html=html.replace('</nav>','<a href="#bons-cadeaux">Bons cadeaux</a></nav>');
const section=`<section class="section center" id="bons-cadeaux" style="background:#f5e8dc;padding:70px 6%">
<h2>Offrez de précieux souvenirs</h2>
<p>Une séance photo à offrir à ceux que vous aimez.</p>
<p>Bon cadeau personnalisé, envoyé par e-mail et valable 12 mois.</p>
<a class="btn" href="/test-paypal/">Offrir une séance photo</a>
<p>Version de test : aucun paiement réel.</p>
</section>`;
html=html.replace('<section class="section center" id="contact">',section+'<section class="section center" id="contact">');
fs.mkdirSync('public/test-paypal',{recursive:true});
fs.writeFileSync('public/index.html',html);
for(const f of ['index.html','checkout.js'])
fs.copyFileSync('test-paypal/'+f,'public/test-paypal/'+f);
