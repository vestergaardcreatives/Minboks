(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const view = $('#view');
  const title = $('#page-title');
  const topbar = $('#topbar');
  const topAction = $('#top-action');
  const backButton = $('#back-button');
  const app = $('#app');
  const toast = $('#toast');

  const messages = [
    ['✉','Din arbejdsgiver','Lønseddel 01-12-2026 31-12-2026 Plenty Flow...','tirsdag'],
    ['♧','Styrelsen for Undervisnin...','Genbestilling af SPS','18. dec.'],
    ['—','Feriekonto','Bekræftelse på bestilling af feriepengeudbetali...','17. dec.'],
    ['♧','Styrelsen for Undervisnin...','Genbestilling af SPS','17. dec.'],
    ['—','Rybners','Forløbsbeskrivelse ifm. SPS-forløb','16. dec.'],
    ['—','Rybners','Invitation til SPS-app','16. dec.'],
    ['♙','Uddannelses- og ...','Meddelelse om SU','15. dec.'],
    ['—','Rybners','Information om dit forløb','14. dec.']
  ];
  const categories = [
    ['Banker og sparekasser','79 afsendere'],
    ['Benzin og olie','6 afsendere'],
    ['El og forsyning','147 afsendere'],
    ['Forsikringer og A-kasser',''],
    ['Offentlige myndigheder',''],
    ['Tele og internet',''],
    ['Uddannelse',''],
    ['Øvrige virksomheder','']
  ];
  let page = 'Hjem';
  let subPage = null;
  let senderTab = 'Afsendere';
  let mailFilter = 'Seneste';
  let toastTimer;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
  };
  const rowMarkup = (rows) => `<div class="mail-list">${rows.map((m,i)=>`
    <button class="mail-row" type="button" data-action="open-mail" data-mail-index="${i}">
      <span class="mail-icon">${m[0]}</span>
      <span class="mail-copy"><strong>${m[1]}</strong><span>${m[2]}</span></span>
      <span class="mail-date">${m[3]}</span>
    </button>`).join('')}</div>`;

  function homePage() {
    return `
      <div class="section-head"><h2>Din seneste post</h2><button class="section-action" data-go="Post">Vis alle</button></div>
      ${rowMarkup(messages.slice(0,4))}
      <div class="wallet-heading"><h2>Din e-Wallet</h2><button class="scan-button" data-action="scan">⌁ Scan</button></div>
      <div class="wallets">
        <button class="wallet-card red" type="button" data-subpage="MinBoks ID"><span class="wallet-name">▣ MinBoks</span><span class="wallet-sub">MinBoks ID</span></button>
        <button class="wallet-card blue" type="button" data-subpage="Aldersbevis"><span class="wallet-name">▣ MinBoks</span><span class="wallet-sub">Aldersbevis</span></button>
      </div>
      <h2 class="home-plus-title">Dit Plus</h2>
      <div class="service-panel">
        <button class="service-panel-head" style="width:100%;text-align:left;border:0;background:transparent;color:inherit" data-go="Plus">Øvrige services <span class="chevron">›</span></button>
        <div class="service-tile"><div class="service-logo">m</div><div class="service-label">MinBoks services</div></div>
      </div>
      <div class="more-services">Der er mere at se<span>Vi tilføjer løbende nye services</span><button class="pill-button" data-go="Plus">Vis MinBoks Plus</button></div>`;
  }

  function postPage() {
    const filtered = mailFilter === 'Ulæste' ? messages.slice(0,3) : messages;
    return `
      <div class="post-toolbar">
        <button class="account-select" data-action="account-menu">Albert ⌄</button>
        <div class="post-tools"><button aria-label="Skriv besked" data-action="compose">▧</button><button aria-label="Mapper" data-action="folders">▱</button></div>
      </div>
      <h1 class="post-page-title">Post</h1>
      <input id="post-search" class="search" type="search" placeholder="⌕ Søg" autocomplete="off" aria-label="Søg i post">
      <div id="post-results">${rowMarkup(filtered)}</div>
      <div class="filter-tabs"><button data-mail-filter="Seneste" class="${mailFilter==='Seneste'?'active':''}">Seneste</button><button data-mail-filter="Ulæste" class="${mailFilter==='Ulæste'?'active':''}">Ulæste</button></div>`;
  }

  function sendersPage() {
    return `
      <div class="tabs"><button data-sender-tab="Afsendere" class="${senderTab==='Afsendere'?'active':''}">Afsendere</button><button data-sender-tab="Tilmeldinger" class="${senderTab==='Tilmeldinger'?'active':''}">Tilmeldinger</button></div>
      <input id="sender-search" class="search senders-search" type="search" placeholder="⌕ Søg" autocomplete="off" aria-label="Søg afsendere">
      <p class="senders-intro">Slip for de fysiske breve og tilmeld alle, du vil modtage digital post fra</p>
      <div class="private-feature"><strong>Private virksomheder</strong></div>
      <div class="private-entry"><strong>Private virksomheder</strong><small>Tilmeld her</small><span class="chevron">›</span></div>
      <div class="category-heading">Alle kategorier</div>
      <div class="category-list" id="category-list">${categories.map(c=>`<button class="category-row" type="button" data-action="category"><strong>${c[0]}</strong><span>${c[1]}</span></button>`).join('')}</div>`;
  }

  function plusPage() {
    return `
      <input id="plus-search" class="search" type="search" placeholder="⌕ Søg" autocomplete="off" aria-label="Søg i Plus">
      <p class="plus-intro">Med MinBoks Plus kan du nemt betjene dig selv med services, som kan lette din hverdag</p>
      <article class="feature-card feature-red"><h3>Drifts- og serviceinformation fra MinBoks</h3><div class="feature-foot"><span><i class="feature-icon">e</i> Serviceinformation</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-blue"><h3>Få dine kvitteringer digitalt</h3><div class="feature-foot"><span><i class="feature-icon">✉</i> Storebox</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-pale"><h3>Få styr på dine adgangskoder</h3><div class="feature-foot"><span><i class="feature-icon">▣</i> Adgangskoder</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-green"><h3>Upload og brug dine gavekort og kundekort digitalt</h3><div class="feature-foot"><span><i class="feature-icon">▣</i> Mine kundekort</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-red"><h3>Organiser dine vigtige dokumenter</h3><div class="feature-foot"><span><i class="feature-icon">▣</i> Vigtige dokumenter</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-orange"><h3>Hold dig opdateret</h3><div class="feature-foot"><span><i class="feature-icon">e</i> MinBoks anbefaler</span><button data-action="open-service">Åbn</button></div></article>`;
  }

  function profilePage() {
    return `
      <div class="profile-section-label" style="margin-top:7px">Profiler</div>
      <div class="profile-group">
        <div class="profile-row"><div class="row-copy"><strong>Post fra private virksomheder</strong><span>Dine profiloplysninger</span></div></div>
        <div class="profile-row"><div class="row-copy">Navn, e-mail, mobilnummer</div></div>
        <div class="profile-row"><div class="row-copy">Notifikationer</div></div>
      </div>
      <div class="profile-section-label">Post fra det offentlige</div>
      <div class="profile-group">
        <div class="profile-row"><div class="row-copy"><strong>Post fra det offentlige</strong><span>Dine kontaktoplysninger</span></div><span class="profile-symbol">✉</span></div>
        <div class="profile-row"><div class="row-copy">Kontaktinformation</div></div>
        <div class="profile-row"><div class="row-copy">NemSMS</div></div>
      </div>
      <div class="profile-section-label">Indstillinger</div>
      <div class="profile-group">
        <div class="settings-row"><span class="settings-symbol">♙</span>Sikkerhed <span class="chevron">›</span></div>
        <div class="settings-row"><span class="settings-symbol">◎</span>Sprog <span class="chevron">›</span></div>
        <div class="settings-row"><span class="settings-symbol">▣</span>Stamoplysninger <span class="chevron">›</span></div>
        <div class="settings-row"><span class="settings-symbol">◷</span>Hjælp <span class="chevron">›</span></div>
        <div class="settings-row"><span class="settings-symbol">ⓘ</span>Om <span class="chevron">›</span></div>
      </div>
      <div class="profile-section-label">MinBoks</div>
      <div class="profile-group"><div class="settings-row">Udgivelsesoplysninger <span class="chevron">›</span></div></div>
      <p class="profile-note">MinBoks er en uofficiel visuel prototype. Profilkort og alderskort er ikke gyldige som legitimation eller aldersbevis.</p>`;
  }

  function profileCardPage(isAge=false) {
    return isAge ? `
      <div class="age-card">
        <span class="age-brand">▣ MinBoks</span><span class="age-type">IKKE GYLDIGT ALDERSBEVIS</span>
        <img class="age-photo" src="./albert.jpg" alt="Profilfoto">
        <span class="age-placeholder">Alderskort</span>
      </div>
      <div class="card-actions">
        <button class="card-action" data-action="add-photo">Tilføj pasfoto<small>Gør din profil klar til personlig visning</small><span class="chevron">›</span></button>
        <button class="card-action" data-action="show-qr">Vis QR-kode<small>QR-funktionen er ikke aktiv</small><span class="chevron">›</span></button>
      </div>
      <div class="remove-card" data-action="remove-card">Fjern kort</div>
      <p class="card-disclaimer">Dette er kun et visuelt profilkort. Det bekræfter ikke alder og kan ikke bruges ved køb, adgangskontrol eller som legitimation.</p>` : `
      <div class="profile-id-card">
        <div class="profile-id-brand"><span>▣ MinBoks</span><small>MINBOKS ID</small></div>
        <span class="invalid-label">IKKE GYLDIGT ID</span>
        <img class="profile-photo" src="./albert.jpg" alt="Profilfoto af Albert V. Sørensen">
        <div class="profile-id-name">Navn<strong>Albert V. Sørensen</strong></div>
      </div>
      <div class="card-actions">
        <button class="card-action" data-action="add-photo">Tilføj pasfoto<small>Gør dit profilkort klar til personlig visning</small><span class="chevron">›</span></button>
        <button class="card-action" data-action="show-qr">Vis QR-kode<small>QR-funktionen er ikke aktiv</small><span class="chevron">›</span></button>
      </div>
      <div class="remove-card" data-action="remove-card">Fjern kort</div>
      <p class="card-disclaimer">Dette er et visuelt profilkort i MinBoks. Det er ikke en officiel digital identitet og kan ikke bruges som legitimation eller til login.</p>`;
  }

  const pageRenderers = { Hjem: homePage, Post: postPage, Afsendere: sendersPage, Plus: plusPage, Profil: profilePage };

  function setHeader() {
    app.classList.toggle('fullscreen', Boolean(subPage));
    app.classList.toggle('no-topbar', !subPage && (page === 'Post' || page === 'Afsendere'));
    app.classList.toggle('profile-layout', !subPage && page === 'Profil');
    topbar.classList.remove('center-title','profile-title');
    backButton.classList.add('is-hidden');
    topAction.style.visibility = 'visible';
    if (subPage) {
      title.textContent = subPage === 'MinBoks ID' ? 'MinBoks ID' : 'Aldersbevis';
      topbar.classList.add('center-title');
      topAction.textContent = 'Luk';
    } else if (page === 'Post' || page === 'Afsendere') {
      title.textContent = '';
      topAction.textContent = '';
    } else if (page === 'Profil') {
      title.textContent = 'Albert';
      topAction.textContent = 'Log af';
    } else if (page === 'Plus') {
      title.textContent = 'Plus';
      topbar.classList.add('center-title');
      topAction.textContent = 'Tilføjet';
    } else {
      title.textContent = 'Hjem';
      topAction.textContent = '♧';
    }
  }
  function render() {
    setHeader();
    view.innerHTML = subPage ? profileCardPage(subPage === 'Aldersbevis') : pageRenderers[page]();
    document.querySelectorAll('.tabbar [data-page]').forEach(btn => btn.classList.toggle('active', !subPage && btn.dataset.page === page));
    view.scrollTop = 0;
  }
  function go(next) { subPage = null; page = next; senderTab = 'Afsendere'; render(); }

  document.querySelector('.tabbar').addEventListener('click', e => {
    const btn = e.target.closest('[data-page]');
    if (btn) go(btn.dataset.page);
  });
  backButton.addEventListener('click', () => { subPage = null; render(); });
  topAction.addEventListener('click', () => { if (subPage) { subPage = null; render(); return; } if (page === 'Profil') { showToast('Log af er ikke aktiv i denne prototype.'); return; } if (page === 'Plus') { showToast('Du har ikke tilføjet nogen services endnu.'); return; } showToast(page === 'Hjem' ? 'Ingen nye notifikationer.' : 'Der er ingen nye oplysninger.'); });

  view.addEventListener('click', e => {
    const sub = e.target.closest('[data-subpage]');
    if (sub) { subPage = sub.dataset.subpage; render(); return; }
    const nav = e.target.closest('[data-go]');
    if (nav) { go(nav.dataset.go); return; }
    const senderTabButton = e.target.closest('[data-sender-tab]');
    if (senderTabButton) { senderTab = senderTabButton.dataset.senderTab; render(); return; }
    const filter = e.target.closest('[data-mail-filter]');
    if (filter) { mailFilter = filter.dataset.mailFilter; render(); return; }
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    const responses = {
      scan: 'Scan er ikke aktiv i denne prototype.',
      'open-mail': 'Dette er en fiktiv eksempelbesked.',
      'account-menu': 'Profil: Albert V. Sørensen.',
      compose: 'Det er ikke muligt at skrive eller sende post her.',
      folders: 'Der er ingen mapper i denne prototype.',
      category: 'Afsenderkategorien er kun vist som eksempel.',
      added: 'Du har ikke tilføjet nogen services endnu.',
      'add-service': 'Denne service er kun vist som en visuel oversigt.',
      'open-service': 'Denne service er ikke aktiv.',
      logout: 'Log af er ikke aktiv i denne prototype.',
      'add-photo': 'Profilfotoet er allerede valgt.',
      'show-qr': 'Der oprettes ikke en QR-kode til dette profilkort.',
      'remove-card': 'Kortet er kun en visuel del af prototypen.'
    };
    showToast(responses[action] || 'Funktionen er ikke aktiv.');
  });

  view.addEventListener('input', e => {
    if (e.target.id === 'post-search') {
      const q = e.target.value.toLocaleLowerCase('da');
      const rows = messages.filter(m => m.join(' ').toLocaleLowerCase('da').includes(q));
      $('#post-results').innerHTML = rowMarkup(rows);
    }
    if (e.target.id === 'sender-search') {
      const q = e.target.value.toLocaleLowerCase('da');
      const rows = categories.filter(c => c.join(' ').toLocaleLowerCase('da').includes(q));
      $('#category-list').innerHTML = rows.map(c=>`<button class="category-row" type="button" data-action="category"><strong>${c[0]}</strong><span>${c[1]}</span></button>`).join('');
    }
    if (e.target.id === 'plus-search') {
      const q = e.target.value.toLocaleLowerCase('da');
      view.querySelectorAll('.feature-card').forEach(card => card.hidden = !card.innerText.toLocaleLowerCase('da').includes(q));
    }
  });

  // Fresh cache version: the previous worker's old app shell is discarded on activation.
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js?v=5').catch(() => {}));
  }
  render();
})();
