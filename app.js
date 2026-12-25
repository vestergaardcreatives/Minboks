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
  const profileName = 'Min profil';

  const messages = [
    ['♛','Styrelsen for Samfundssi...','Forbered dig på kriser','15. dec.',true],
    ['R','Rybners','Informationsbrev om profilundersøgelsen','10. dec.',true],
    ['P','Digital Straffeattest Anmodn...','Digital Straffeattest Anmodning om samtykke','26. nov.',false],
    ['P','Digital Børneattest Anmodni...','Digital Børneattest Anmodning om samtykke','26. nov.',false]
  ];
  const categories = [
    ['Banker og sparekasser','78 afsendere'],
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
  let openMailIndex = null;
  let attachmentPreview = null;
  let senderTab = 'Afsendere';
  let mailFilter = 'Seneste';
  let toastTimer;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
  };

  let qrPatternTimer = null;
  function closeDemoQR() {
    if (qrPatternTimer) clearTimeout(qrPatternTimer);
    qrPatternTimer = null;
    const overlay = app.querySelector('.qr-demo-overlay');
    if (overlay) overlay.remove();
  }
  function showDemoQR() {
    closeDemoQR();
    const overlay = document.createElement('div');
    overlay.className = 'qr-demo-overlay';
    overlay.innerHTML = `
      <section class="qr-demo-panel" role="dialog" aria-modal="true" aria-label="Tilfældigt QR-testmønster">
        <button class="qr-demo-close" type="button" aria-label="Luk">×</button>
        <div class="qr-demo-kicker">MINBOKS · TEST</div>
        <h2>QR-testmønster</h2>
        <canvas class="qr-demo-canvas" width="348" height="348" aria-label="Tilfældigt mønster, ikke en rigtig QR-kode"></canvas>
        <p class="qr-demo-caption">Tilfældigt mønster – kan ikke scannes</p>
        <span class="qr-demo-status"><i></i> Mønstret ændres automatisk</span>
      </section>`;
    app.appendChild(overlay);
    const canvas = overlay.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    function redraw() {
      if (!overlay.isConnected) return;
      const n = 29, cell = canvas.width / n;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      // Random modules only: intentionally omit QR finder, timing and alignment patterns.
      for (let y=0; y<n; y++) {
        for (let x=0; x<n; x++) {
          const r = Math.random();
          if (r < 0.47) {
            ctx.fillStyle = '#111';
            const inset = Math.random() > 0.82 ? cell*0.16 : 0;
            ctx.fillRect(x*cell+inset,y*cell+inset,cell-inset*2,cell-inset*2);
          }
        }
      }
      // A few scattered white gaps keep it visibly decorative rather than a valid code.
      for (let i=0;i<18;i++) {
        const x=Math.floor(Math.random()*n), y=Math.floor(Math.random()*n);
        ctx.clearRect(x*cell,y*cell,cell,cell);
      }
      qrPatternTimer = setTimeout(redraw, 500 + Math.random()*500);
    }
    redraw();
    overlay.addEventListener('click', e => {
      if (e.target === overlay || e.target.closest('.qr-demo-close')) closeDemoQR();
    });
  }

    const rowMarkup = (rows) => `<div class="mail-list">${rows.map(m=>`
    <button class="mail-row" type="button" data-action="open-mail" data-mail-index="${messages.indexOf(m)}">
      <span class="mail-icon">${m[0]}</span>
      <span class="mail-copy"><strong>${m[1]}</strong><span>${m[2]}</span></span>
      <span class="mail-trailing"><span class="mail-date">${m[3]}</span>${m[4] ? '<svg class="paperclip" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12.5 14.8 5.7a4 4 0 0 1 5.7 5.7l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.1-9.1"/></svg>' : ''}</span>
    </button>`).join('')}</div>`;

  const mailDetails = {
    0: {
      sender: 'Styrelsen for Samfundssikkerhed',
      subject: 'Forbered dig på kriser',
      senderMark: '♛',
      attachments: ['Forberedt på kriser'],
      sampleTexts: [
        'En krise kan påvirke adgangen til vand eller muligheden for at handle. Tal med dem, du bor sammen med, om hvordan I holder kontakt, og hvad I gør, hvis hverdagen pludselig ændrer sig. En lille plan kan gøre det lettere at hjælpe hinanden.',
        'Det kan være en fordel at kende sine naboer, før der opstår en situation, hvor nogen har brug for hjælp. Aftal gerne, hvordan I deler praktiske oplysninger, og hvem der kan kontaktes, hvis telefon eller internet ikke virker.',
        'Tænk over, hvad din husstand bruger i løbet af nogle dage. Drikkevand, mad, nødvendig medicin og en lyskilde kan være gode ting at have styr på. Gennemgå listen en gang imellem, så den passer til jeres behov.'
      ],
      document: `
        <div class="letter-agency-mark"><span class="agency-crown">♛</span><span>Styrelsen for<br>Samfundssikkerhed</span></div>
        <div class="letter-recipient">Kære Albert Vestergaard Sørensen<br><em>Forberedt på kriser</em></div>
        <h2>Forbered dig, så står vi stærkere</h2>
        <p>Når en krise rammer, gør det en forskel, at vi er forberedte, og at vi har talt sammen. Derfor er det en god idé, at du og din familie overvejer, hvordan I kan klare jer i nogle dage.</p>
        <p>Styrelsen for Samfundssikkerhed har i samarbejde med myndigheder og andre aktører samlet gode råd i folderen <b>Forberedt på kriser</b>.</p>
        <p>Den peger blandt andet på, at det kan være en hjælp at have vand, mad og nødvendig medicin på lager. Tal også med familie, venner eller naboer om, hvordan I kan hjælpe hinanden.</p>
        <p>Du kan læse mere om anbefalingerne og finde flere råd i den vedhæftede folder.</p>
        <p class="letter-language">English and other languages<br>Information on how to prepare for crisis situations is available in several languages at samsik.dk/beredskab.</p>
        <p>Med venlig hilsen</p>
        <p class="letter-signature">Laila Reenberg<br>Direktør, Styrelsen for Samfundssikkerhed</p>`
    },
    1: {
      sender: 'Rybners',
      subject: 'Informationsbrev om profilundersøgelsen',
      senderMark: 'R',
      attachments: ['Rybners_Infotilelever_Ungeprofilund...', 'Rybners_Infotilforældre_Ungeprofilu...'],
      sampleTexts: [
        'Ungeprofilundersøgelsen handler om unges hverdag, trivsel og fællesskaber. Når mange elever deltager, kan svarene give skolen og kommunen et samlet indblik i, hvad der fylder for unge.',
        'Læs informationen om undersøgelsen, før du beslutter dig for at deltage. Hvis du har spørgsmål om indholdet eller om, hvordan svarene bruges, kan du tale med en lærer eller en voksen, du har tillid til.',
        'Der er ikke rigtige eller forkerte svar i en undersøgelse om hverdagsliv. Det vigtigste er, at du læser vejledningen og svarer ud fra dine egne oplevelser. Oplysninger behandles efter rammerne beskrevet i informationsbrevet.'
      ],
      document: `
        <div class="letter-rybners-mark">Rybners<small>GYMNASIUM</small></div>
        <p class="rybners-letter-copy">Rybners Gymnasium gennemfører Ungeprofilundersøgelsen, på vegne af Esbjerg Kommune. I vedhæftede filer finder du information om ungeprofilundersøgelsen 2024/2025.</p>`
    }
  };

  function mailDetailPage(index) {
    const mail = mailDetails[index];
    const attachmentRows = mail.attachments.map((name, attachmentIndex) => `
      <button class="attachment-row" type="button" data-action="open-attachment" data-attachment-index="${attachmentIndex}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12.5 14.8 5.7a4 4 0 0 1 5.7 5.7l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.1-9.1"/></svg>
        <span>${name}</span>
      </button>`).join('');

    return `
      <div class="mail-reader">
        <div class="reader-toolbar">
          <button class="reader-circle reader-back" type="button" data-action="mail-back" aria-label="Tilbage">‹</button>
          <div class="reader-tools"><button class="reader-circle reader-color" type="button" data-action="mail-options" aria-label="Mailværktøjer"><span>✿</span></button><button class="reader-circle reader-more" type="button" data-action="mail-options" aria-label="Flere muligheder">⋮</button></div>
        </div>
        <div class="letter-window"><article class="letter-page ${index === 0 ? 'letter-agency' : 'letter-school'}">${mail.document}</article></div>
        <section class="attachment-sheet ${mail.attachments.length > 1 ? 'two-attachments' : 'one-attachment'}" aria-label="Mail og vedhæftninger">
          <div class="sheet-handle" aria-hidden="true"></div>
          <div class="sheet-mail-heading"><span class="sheet-sender-mark ${index === 0 ? 'agency-sender-mark' : ''}">${mail.senderMark}</span><div><strong>${mail.sender}</strong><span>${mail.subject}</span></div></div>
          <h2 class="attachments-title">Vedhæftninger</h2>
          <div class="attachment-list">${attachmentRows}</div>
        </section>
      </div>`;
  }

  function attachmentPreviewPage() {
    const mail = mailDetails[attachmentPreview.mailIndex];
    return `
      <div class="attachment-reader">
        <div class="reader-toolbar">
          <button class="reader-circle reader-back" type="button" data-action="attachment-back" aria-label="Tilbage til mailen">‹</button>
          <strong class="attachment-toolbar-label">Vedhæftning</strong>
          <button class="reader-circle reader-more" type="button" data-action="mail-options" aria-label="Flere muligheder">⋮</button>
        </div>
        <div class="attachment-paper-window"><article class="attachment-document">
          <span class="test-document-label">TESTVEDHÆFTNING</span>
          <span class="test-document-filename">${attachmentPreview.filename}</span>
          <h1>${mail.subject}</h1>
          <p>${attachmentPreview.text}</p>
          <p class="test-document-note">Dette er en fiktiv eksempeltekst til test.</p>
        </article></div>
      </div>`;
  }

  function homePage() {
    return `
      <div class="section-head"><h2>Din seneste post</h2><button class="section-action" data-go="Post">Vis alle</button></div>
      ${rowMarkup(messages)}
      <div class="wallet-heading"><h2>Din e-Wallet</h2><button class="scan-button" data-action="scan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM19 14h2M19 18v3M14 21h2"/></svg><span>Scan</span></button></div>
      <div class="wallets">
        <button class="wallet-card red" type="button" data-subpage="e-Boks ID"><span class="wallet-brand"><span class="wallet-mark">e</span>e-Boks</span><span class="wallet-sub">e-Boks ID</span></button>
        <button class="wallet-card blue" type="button" data-subpage="Aldersbevis"><span class="wallet-brand"><span class="wallet-mark">e</span>e-Boks</span><span class="wallet-sub">Aldersbevis</span></button>
      </div>
      <h2 class="home-plus-title">Dit Plus</h2>
      <div class="service-panel">
        <button class="service-panel-head" type="button" data-go="Plus">Øvrige services <span class="chevron">›</span></button>
        <div class="service-tile"><div class="service-logo">e</div><div class="service-label">e-Boks anbef...</div></div>
      </div>
      <div class="more-services"><strong>Der er mere at se</strong><span>Vi tilføjer løbende nye services</span><button class="pill-button" data-go="Plus">Vis e-Boks Plus</button></div>`;
  }
  function postPage() {
    const filtered = mailFilter === 'Ulæste' ? messages.slice(0,2) : messages;
    return `
      <div class="post-toolbar">
        <button class="account-select" data-action="account-menu">${profileName} <span>⌄</span></button>
        <div class="post-tools"><button aria-label="Skriv besked" data-action="compose"><svg viewBox="0 0 24 24"><path d="M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m14 4 6-3 3 3-3 6-9 9-4 1 1-4Z"/></svg></button><button aria-label="Mapper" data-action="folders"><svg viewBox="0 0 24 24"><path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg></button></div>
      </div>
      <input id="post-search" class="search" type="search" placeholder="⌕  Søg" autocomplete="off" aria-label="Søg i post">
      <div id="post-results">${rowMarkup(filtered)}</div>
      <div class="post-archive-note">Dette er post, du har modtaget de seneste 90 dage. Find ældre post i dine mapper eller brug søgefunktionen.<button data-action="folders">Åbn mapper</button></div>
      <div class="filter-tabs"><button data-mail-filter="Seneste" class="${mailFilter==='Seneste'?'active':''}">Seneste</button><button data-mail-filter="Ulæste" class="${mailFilter==='Ulæste'?'active':''}">Ulæste</button></div>`;
  }
  function sendersPage() {
    return `
      <div class="senders-header"><h1>Afsendere</h1><button data-sender-tab="Tilmeldinger">Tilmeldinger</button></div>
      <input id="sender-search" class="search senders-search" type="search" placeholder="⌕  Søg" autocomplete="off" aria-label="Søg afsendere">
      <p class="senders-intro">Slip for de fysiske breve og tilmeld alle, du vil modtage digital post fra</p>
      <div class="private-card">
        <div class="private-feature"><strong>Private virksomheder</strong></div>
        <div class="private-entry"><strong>Private virksomheder</strong><small>Tilmeld her</small><span class="chevron">›</span></div>
      </div>
      <div class="category-heading">Alle kategorier</div>
      <div class="category-list" id="category-list">${categories.map(c=>`<button class="category-row" type="button" data-action="category"><strong>${c[0]}</strong><span>${c[1]}</span></button>`).join('')}</div>`;
  }
  function plusPage() {
    return `
      <input id="plus-search" class="search" type="search" placeholder="⌕  Søg" autocomplete="off" aria-label="Søg i Plus">
      <p class="plus-intro">Med e-Boks Plus kan du nemt betjene dig selv med services, som kan lette din hverdag</p>
      <article class="feature-card feature-red feature-serviceinfo"><h3>Drifts- og serviceinformation fra e-Boks</h3><div class="feature-foot"><span><i class="feature-icon">e</i> Serviceinformation</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-blue feature-receipts"><h3>Få dine kvitteringer digitalt</h3><div class="feature-foot"><span><i class="feature-icon">▤</i> Storebox</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-pale feature-passwords"><h3>Få styr på dine adgangskoder</h3><div class="feature-foot"><span><i class="feature-icon">▣</i> Adgangskoder</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-servicebook"><h3>Hold styr på din bil med Digital Servicebog</h3><div class="feature-foot"><span><i class="feature-icon">✓</i> Digital Servicebog</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-home"><h3>Alle dokumenter relateret til din bolig</h3><div class="feature-foot"><span><i class="feature-icon">⌂</i> Mit hjem</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-valuables"><h3>Få en oversigt over dine værdigenstande</h3><div class="feature-foot"><span><i class="feature-icon">◉</i> Værdigenstande</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-green feature-giftcards"><h3>Upload og brug dine gavekort og kundekort digitalt</h3><div class="feature-foot"><span><i class="feature-icon">▣</i> Mine kundekort</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-red feature-documents"><h3>Organiser dine vigtige dokumenter</h3><div class="feature-foot"><span><i class="feature-icon">▤</i> Vigtige dokumenter</span><button data-action="add-service">Tilføj</button></div></article>
      <article class="feature-card feature-orange feature-advice"><h3>Hold dig opdateret</h3><div class="feature-foot"><span><i class="feature-icon">M</i> MinBoks anbefaler</span><button data-action="open-service">Åbn</button></div></article>`;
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
      <div class="profile-section-label">Andet</div>
      <div class="profile-group"><div class="settings-row">Udgivelsesoplysninger <span class="chevron">›</span></div></div>
      <p class="profile-note">MinBoks er en uofficiel visuel prototype. Profilkort og alderskort er ikke gyldige som legitimation eller aldersbevis.</p>`;
  }

  let ageMotionListening = false;
  function attachAgeCardMotion() {
    const card = view.querySelector('.demo-age');
    if (!card || card.dataset.motionReady === '1') return;
    card.dataset.motionReady = '1';
    const handleOrientation = (event) => {
      if (!Number.isFinite(event.beta) || !Number.isFinite(event.gamma)) return;
      const beta = Math.max(-40, Math.min(40, event.beta));
      const gamma = Math.max(-40, Math.min(40, event.gamma));
      // Move the diagonal specular highlight across the card as the phone tilts.
      card.style.setProperty('--shine-x', `${gamma * 2.5}px`);
      card.style.setProperty('--shine-y', `${beta * 1.8}px`);
      card.style.setProperty('--shine-rotate', `${27 + gamma * .22}deg`);
      card.style.setProperty('--shine-opacity', `${0.48 + Math.min(0.35, Math.abs(beta + gamma) / 130)}`);
      card.style.setProperty('--card-tilt-x', `${beta * -.035}deg`);
      card.style.setProperty('--card-tilt-y', `${gamma * .045}deg`);
    };
    card.addEventListener('click', async () => {
      if (ageMotionListening) return;
      try {
        const motionPermission = window.DeviceOrientationEvent?.requestPermission;
        if (typeof motionPermission === 'function') {
          const permission = await motionPermission.call(window.DeviceOrientationEvent);
          if (permission !== 'granted') {
            showToast('Bevægelseseffekten kræver adgang til bevægelse.');
            return;
          }
        }
        if (!('DeviceOrientationEvent' in window)) {
          showToast('Denne enhed understøtter ikke bevægelseseffekten.');
          return;
        }
        window.addEventListener('deviceorientation', handleOrientation, { passive: true });
        ageMotionListening = true;
        card.classList.add('motion-enabled');
        showToast('Vip telefonen for at flytte lysrefleksionen.');
      } catch (_) {
        showToast('Bevægelseseffekten kunne ikke aktiveres.');
      }
    });
  }

  function profileCardPage(isAge=false) {
    const description = isAge
      ? 'Aldersbeviset lader dig bekræfte din alder og samtidig forblive anonym. Du kan bruge det online eller fysisk til købmed aldersgrænse og ved adgang til koncerter og natteliv.'
      : 'e-Boks id er din digitale identitet, som du nemt og sikkert kan bruge online til at logge ind på andre tjenester og til at bevise, hvem du er ved personligt fremmøde.';
    return `
      <div class="wallet-detail-spacer" aria-hidden="true"></div>
      <article class="demo-credential ${isAge ? 'demo-age' : 'demo-id'}" aria-label="Ugyldigt demo ${isAge ? 'aldersbevis' : 'ID'} – kun visuel prototype">
        <span class="credential-facets" aria-hidden="true"></span>
        <span class="credential-demo-watermark" aria-hidden="true">TEST · IKKE GYLDIG</span>
        ${isAge ? '<span class="credential-shine" aria-hidden="true"></span><span class="credential-motion-hint">TRYK OG VIP TELEFONEN</span>' : ''}
        <div class="demo-card-top"><span class="demo-brand"><i>e</i> Boks</span><span>${isAge ? 'ALDERSBEVIS' : 'E-BOKS ID'}</span></div>
        <div class="demo-card-main">
          <div class="demo-avatar"><img src="./albert.jpg" alt="Profilfoto på demo-kortet"></div>
          <div class="demo-card-detail">${isAge ? '<strong>18+</strong>' : '<small>Navn</small><b>Albert V. Sørensen</b>'}</div>
        </div>

      </article>
      <div class="wallet-detail-actions">
        <button class="wallet-detail-row" data-action="show-qr"><strong>Vis QR-kode</strong><span>Vis et tilfældigt, ikke-scannérbart testmønster</span><i class="chevron">›</i></button>
      </div>
      <button class="wallet-detail-row remove-proof" data-action="remove-card">Fjern bevis</button>
      <p class="wallet-detail-copy">${description}</p>`;
  }

  const pageRenderers = { Hjem: homePage, Post: postPage, Afsendere: sendersPage, Plus: plusPage, Profil: profilePage };

  function setHeader() {
    app.classList.toggle('fullscreen', Boolean(subPage) || openMailIndex !== null || attachmentPreview !== null);
    app.classList.toggle('mail-open', openMailIndex !== null || attachmentPreview !== null);
    app.classList.toggle('no-topbar', !subPage && (page === 'Post' || page === 'Afsendere'));
    app.classList.toggle('profile-layout', !subPage && page === 'Profil');
    topbar.classList.remove('center-title','profile-title');
    backButton.classList.add('is-hidden');
    topAction.style.visibility = 'visible';
    topAction.classList.remove('home-bell');
    topAction.setAttribute('aria-label','');
    if (subPage) {
      title.textContent = subPage === 'e-Boks ID' ? 'e-Boks ID' : 'Aldersbevis';
      topbar.classList.add('center-title');
      topAction.textContent = 'Luk';
    } else if (page === 'Post' || page === 'Afsendere') {
      title.textContent = '';
      topAction.textContent = '';
    } else if (page === 'Profil') {
      title.textContent = profileName;
      topAction.textContent = 'Log af';
      topAction.setAttribute('aria-label','Log af');
    } else if (page === 'Plus') {
      title.textContent = 'Plus';
      topbar.classList.add('center-title');
      topAction.textContent = 'Tilføjet';
    } else {
      title.textContent = 'Hjem';
      topAction.classList.add('home-bell');
      topAction.setAttribute('aria-label','Notifikationer');
      topAction.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 10h18c0-3-3-3-3-10Z"/><path d="M9.5 22a2.5 2.5 0 0 0 5 0"/></svg>';
    }
  }
  function render() {
    setHeader();
    view.innerHTML = attachmentPreview ? attachmentPreviewPage() : openMailIndex !== null ? mailDetailPage(openMailIndex) : subPage ? profileCardPage(subPage === 'Aldersbevis') : pageRenderers[page]();
    document.querySelectorAll('.tabbar [data-page]').forEach(btn => btn.classList.toggle('active', !subPage && btn.dataset.page === page));
    if (subPage === 'Aldersbevis') attachAgeCardMotion();
    view.scrollTop = 0;
  }
  function go(next) { attachmentPreview = null; openMailIndex = null; subPage = null; page = next; senderTab = 'Afsendere'; render(); }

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
    const actionElement = e.target.closest('[data-action]');
    const action = actionElement?.dataset.action;
    if (!action) return;
    if (action === 'open-mail') {
      const index = Number(actionElement.dataset.mailIndex);
      if (mailDetails[index]) { attachmentPreview = null; openMailIndex = index; render(); }
      return;
    }
    if (action === 'mail-back') { attachmentPreview = null; openMailIndex = null; render(); return; }
    if (action === 'attachment-back') { attachmentPreview = null; render(); return; }
    if (action === 'open-attachment') {
      const mail = mailDetails[openMailIndex];
      const attachmentIndex = Number(actionElement.dataset.attachmentIndex);
      if (mail && mail.attachments[attachmentIndex]) {
        const randomText = mail.sampleTexts[Math.floor(Math.random() * mail.sampleTexts.length)];
        attachmentPreview = { mailIndex: openMailIndex, filename: mail.attachments[attachmentIndex], text: randomText };
        render();
      }
      return;
    }
    if (action === 'mail-options') { showToast('Flere mailindstillinger er ikke aktive.'); return; }
    if (action === 'show-qr') { showDemoQR(); return; }
    const responses = {
      scan: 'Scan er ikke aktiv i denne prototype.',
      'account-menu': `Profil: ${profileName}.`,
      compose: 'Det er ikke muligt at skrive eller sende post her.',
      folders: 'Der er ingen mapper i denne prototype.',
      category: 'Afsenderkategorien er kun vist som eksempel.',
      added: 'Du har ikke tilføjet nogen services endnu.',
      'add-service': 'Denne service er kun vist som en visuel oversigt.',
      'open-service': 'Denne service er ikke aktiv.',
      logout: 'Log af er ikke aktiv i denne prototype.',
      'show-qr': 'Demoen opretter ikke en QR-kode.',
      'remove-card': 'Demo-kortet er kun en visuel prototype.'
    };
    showToast(responses[action] || 'Funktionen er ikke aktiv.');
  });

  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDemoQR(); });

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
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js?v=18').catch(() => {}));
  }
  render();
})();
