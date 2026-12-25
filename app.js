const view=document.querySelector('#view');
const title=document.querySelector('#page-title');
const back=document.querySelector('#back-button');
const topAction=document.querySelector('#top-action');

const mailData=[
 ['✉','Din arbejdsgiver','Lønseddel 01-12-2026 31-12-2026 Plenty Flow...','tirsdag'],
 ['♧','Styrelsen for Undervisnin...','Genbestilling af SPS','18. dec.'],
 ['—','Feriekonto','Bekræftelse på bestilling af feriepengeudbetali...','17. dec.'],
 ['♧','Styrelsen for Undervisnin...','Genbestilling af SPS','17. dec.'],
 ['—','Rybners','Forløbsbeskrivelse ifm. SPS-forløb','16. dec.'],
 ['—','Rybners','Invitation til SPS-app','16. dec.'],
 ['♙','Uddannelses- og ...','Meddelelse om SU','15. dec.']
];
const categories=[
 ['Banker og sparekasser','79 afsendere'],
 ['Benzin og olie','6 afsendere'],
 ['El og forsyning','147 afsendere'],
 ['Forsikringer og A-kasser',''],
 ['Offentlige myndigheder',''],
 ['Tele og internet',''],
 ['Uddannelse','']
];
let currentPage='Hjem', subPage=null, senderTab='Afsendere';

function mailRows(items=mailData){
 return `<div class="mail-list">${items.map(m=>`<button class="mail-row" data-action="mail"><span class="mail-icon">${m[0]}</span><span class="mail-copy"><strong>${m[1]}</strong><span>${m[2]}</span></span><span class="date">${m[3]}</span></button>`).join('')}</div>`;
}
function home(){
 return `<div class="section-head"><h2>Din seneste post</h2><button class="text-action" data-go="Post">Vis alle</button></div>
 ${mailRows(mailData.slice(0,4))}
 <div class="wallet-head"><h2>Din e-Wallet</h2><button class="scan" data-action="scan">▧ Scan</button></div>
 <div class="wallets">
  <button class="wallet red" data-go="MinBoks ID"><span>▣ MinBoks</span><span class="wallet-foot">MinBoks ID</span></button>
  <button class="wallet blue" data-go="Aldersbevis"><span>▣ MinBoks</span><span class="wallet-foot">Aldersbevis</span></button>
 </div>
 <h2 style="margin:22px 8px 8px">Dit Plus</h2>
 <button class="panel panel-row" style="width:100%;text-align:left" data-go="Plus">Øvrige services <span class="chevron">›</span></button>
 <div class="sub-service"><span class="chevron">›</span><div class="service-logo">m</div><div class="service-caption">MinBoks services</div></div>
 <div class="empty">Der er mere at se<br><span class="muted">Vi tilføjer løbende nye services</span><br><br><button class="text-action" data-go="Plus">Vis MinBoks Plus</button></div>`;
}
function post(){
 return `<div class="profile-heading"><span class="small">Alma ⌄</span><span class="small">▧　▱</span></div>
 <input class="search" placeholder="⌕  Søg" aria-label="Søg i post">
 ${mailRows(mailData.concat(mailData.slice(1,5)))}
 <div class="tabs" style="margin-top:12px"><button class="selected">Seneste</button><button>Ulæste</button></div>`;
}
function senders(){
 return `<div class="tabs"><button class="${senderTab==='Afsendere'?'selected':''}" data-sender-tab="Afsendere">Afsendere</button><button class="${senderTab==='Tilmeldinger'?'selected':''}" data-sender-tab="Tilmeldinger">Tilmeldinger</button></div>
 <input class="search" placeholder="⌕  Søg">
 <p class="intro">Slip for de fysiske breve og tilmeld alle, du vil modtage digital post fra</p>
 <div class="feature redcard" style="min-height:110px;justify-content:center"><h3 style="text-align:center;max-width:none">Private virksomheder</h3></div>
 <h2 style="margin:17px 8px 8px">Alle kategorier</h2>
 <div class="category-list">${categories.map(c=>`<button class="category" data-action="category"><strong>${c[0]}</strong><span>${c[1]}</span><span class="chevron">›</span></button>`).join('')}</div>`;
}
function plus(){
 return `<div class="section-head"><span></span><button class="text-action">Tilføjet</button></div>
 <input class="search" placeholder="⌕  Søg">
 <p class="plus-intro">Med MinBoks Plus kan du nemt betjene dig selv med services, som kan lette din hverdag</p>
 <div class="feature plus-feature redcard"><h3>Drifts- og serviceinformation fra MinBoks</h3><div class="foot"><span>▣　Serviceinformation</span><button data-action="add">Tilføj</button></div></div>
 <div class="feature plus-feature bluecard"><h3>Få dine kvitteringer digitalt</h3><div class="foot"><span>✉　Storebox</span><button data-action="add">Tilføj</button></div></div>
 <div class="feature plus-feature pale"><h3>Få styr på dine adgangskoder</h3><div class="foot"><span>▣　Adgangskoder</span><button data-action="add">Tilføj</button></div></div>
 <div class="feature plus-feature green"><h3>Upload og brug dine gavekort og kundekort digitalt</h3><div class="foot"><span>▣　Mine kundekort</span><button data-action="add">Tilføj</button></div></div>
 <div class="feature plus-feature redcard"><h3>Organiser dine vigtige dokumenter</h3><div class="foot"><span>▣　Vigtige dokumenter</span><button data-action="add">Tilføj</button></div></div>`;
}
function profile(){
 return `<div class="profile-heading"><h2>Alma</h2><button class="text-action" data-action="logout">Log af</button></div>
 <div class="profile-group-title">Profiler</div>
 <div class="profile-card">
  <div class="profile-row"><strong>Post fra private virksomheder</strong><span>Dine profiloplysninger</span></div>
  <div class="profile-row"><strong>Navn, e-mail, mobilnummer</strong></div>
  <div class="profile-row"><strong>Notifikationer</strong></div>
 </div>
 <div class="profile-group-title">Post fra det offentlige</div>
 <div class="profile-card">
  <div class="profile-row"><strong>Post fra det offentlige</strong><span>Dine kontaktoplysninger</span></div>
  <div class="profile-row"><strong>Kontaktinformation</strong></div>
  <div class="profile-row"><strong>NemSMS</strong></div>
 </div>
 <div class="profile-group-title">Indstillinger</div>
 <div class="profile-card">
  <div class="settings-row"><span class="left-icon">♙</span>Sikkerhed <span class="chevron">›</span></div>
  <div class="settings-row"><span class="left-icon">◎</span>Sprog <span class="chevron">›</span></div>
  <div class="settings-row"><span class="left-icon">▣</span>Stamoplysninger <span class="chevron">›</span></div>
  <div class="settings-row"><span class="left-icon">◷</span>Hjælp <span class="chevron">›</span></div>
  <div class="settings-row"><span class="left-icon">ⓘ</span>Om <span class="chevron">›</span></div>
 </div>
 <div class="profile-group-title">MinBoks</div>
 <div class="profile-card"><div class="settings-row">Udgivelsesoplysninger <span class="chevron">›</span></div></div>
 <p class="legal-note">Uofficiel prototype med fiktive eksempeloplysninger. Ikke tilknyttet offentlige myndigheder eller e-Boks.</p>`;
}
function idCard(age=false){
 return `<div class="section-head"><span></span><button class="text-action" data-action="close-card">Luk</button></div>
 <div class="id-card ${age?'blue':''}">
  <div class="id-brand"><span>▣ MinBoks</span><span class="id-type">${age?'ALDERSBEVIS':'MINBOKS ID'}</span></div>
  ${age?'<div class="id-age">16+</div>':'<div class="id-person">♙</div><div class="id-name">Navn<strong>Alma Grøngkjær Sigaard</strong></div>'}
 </div>
 <div class="id-actions">
  <button data-action="photo">Tilføj pasfoto<span>Gør dit bevis klar til personlig fremvisning</span><span class="chevron">›</span></button>
  <button data-action="qr">Vis QR-kode<span>Del dine oplysninger</span><span class="chevron">›</span></button>
 </div>
 <div class="danger" data-action="remove">Fjern bevis</div>
 <p class="legal-note">${age?'Aldersbeviset er kun en visuel prototype. Det bekræfter ikke din alder.':'MinBoks ID er et visuelt eksempel og kan ikke bruges til identifikation eller login.'}</p>`;
}
function render(){
 if(subPage){
  title.textContent=subPage;
  back.classList.remove('hidden');
  topAction.classList.add('hidden');
  view.innerHTML=idCard(subPage==='Aldersbevis');
  document.querySelectorAll('.tabbar button').forEach(b=>b.classList.remove('active'));
  return;
 }
 back.classList.add('hidden');topAction.classList.remove('hidden');
 title.textContent=currentPage;
 topAction.textContent=currentPage==='Hjem'?'♧':currentPage==='Post'?'⌕':'';
 const pages={Hjem:home,Post:post,Afsendere:senders,Plus:plus,Profil:profile};
 view.innerHTML=pages[currentPage]();
 document.querySelectorAll('.tabbar button').forEach(b=>b.classList.toggle('active',b.dataset.page===currentPage));
}
function go(page){subPage=null;currentPage=page;render();view.scrollTop=0;}
document.querySelector('.tabbar').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b)go(b.dataset.page)});
back.addEventListener('click',()=>{subPage=null;go('Hjem')});
view.addEventListener('click',e=>{
 const goButton=e.target.closest('[data-go]');
 if(goButton){const p=goButton.dataset.go;if(p==='MinBoks ID'||p==='Aldersbevis'){subPage=p;render()}else go(p);return;}
 const tab=e.target.closest('[data-sender-tab]');if(tab){senderTab=tab.dataset.senderTab;render();return;}
 const action=e.target.closest('[data-action]')?.dataset.action;
 if(!action)return;
 const messages={scan:'Scan er ikke tilgængelig i denne prototype.',mail:'Dette er en fiktiv eksempelbesked.',add:'Denne service er vist som et visuelt eksempel.',category:'Afsenderkategorien er kun vist som eksempel.',logout:'Log af er ikke tilgængelig i denne prototype.',photo:'Pasfoto kan ikke tilføjes i denne prototype.',qr:'QR-koder er ikke aktive i denne prototype.',remove:'Beviset kan ikke fjernes i denne prototype.'};
 if(action==='close-card'){subPage=null;render();return;}
 if(messages[action])alert(messages[action]);
});
go('Hjem');
if('serviceWorker'in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
