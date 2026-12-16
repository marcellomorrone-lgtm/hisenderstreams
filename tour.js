(() => {
  const script = document.currentScript;
  const origin = new URL(script.src).origin;
  function initialize() {
    const local = origin === 'http://127.0.0.1:8096';
    const paths = ['/premium-home/', '/iptv-system/', '/?design=20260720v6', '/guest-journey-3d/',
      '/digital-signage/',
      '/netzwerk/', '/service-support/'];
    const urls = paths.map(path => new URL(path, origin));
    const coax = local ? 'http://127.0.0.1:8097/' : 'https://coax.hotelinnovativ.tech/';
    const subpage = location.origin === new URL(coax).origin;
    const pathname = location.pathname.replace(/(index\.html)?$/, '').replace(/\/?$/, '/');
    const tvLanguages = { '/en/':'en', '/fr/':'fr', '/it/':'it' };
    const current = subpage || pathname === '/netzwerk-service/' ? 5
      : Object.hasOwn(tvLanguages, pathname) ? 2
      : urls.findIndex(u => u.origin === location.origin && u.pathname === pathname);
    if (document.getElementById('hi-map')) return;
    const pictures = ['','iptv','streams','journey','signage','network','service'];
    const copy = {
      de:['Startseite','Netzwerk','Nächste Lösung','Alle Lösungen','Schliessen','Zur Startseite','Sechs Themen. Ein Partner.'],
      en:['Home','Network','Next solution','All solutions','Close','Back to home','Six topics. One partner.'],
      fr:['Accueil','Réseau','Solution suivante','Toutes les solutions','Fermer','Retour à l’accueil','Six thèmes. Un partenaire.'],
      it:['Home','Rete','Prossima soluzione','Tutte le soluzioni','Chiudi','Torna alla home','Sei temi. Un partner.']
    };
    const solutionLabels = {
      de: ['Lösungen', 'TV-Senderstreams'],
      en: ['Solutions', 'TV channel streams'],
      fr: ['Solutions', 'Chaînes TV en streaming'],
      it: ['Soluzioni', 'Canali TV in streaming']
    };
    const sectionLabels = { de:'Auf dieser Seite', en:'On this page', fr:'Sur cette page', it:'In questa pagina' };
    const footer = document.querySelector('footer.corporate-footer');
    if(current===5 && !subpage){
      function attachCoax(){
      const card = document.querySelector('.modernize .coax-card');
      if(card && !card.querySelector(".hi-cable")){
        card.id='coax';
        const link=document.createElement('a');
        link.className='hi-cable';
        link.href=coax;
        link.textContent='IP über COAX entdecken →';
        const costs=link.cloneNode();
        costs.href=coax+'#kosten';
        costs.textContent='Kosten vergleichen ↗';
        card.querySelector('p').after(link,costs);
        const entry=document.createElement('a');
        entry.className='hi-cable';
        entry.href='#coax';
        entry.textContent='Kein LAN im Zimmer? COAX prüfen ↓';
        document.querySelector('.hero h1')?.parentElement.append(entry);
        if(location.hash==='#coax') requestAnimationFrame(()=>card.scrollIntoView({block:'center'}));
      }
      }
      const startCoax=()=>{
        attachCoax();
        const observer=new MutationObserver(attachCoax);
        observer.observe(document.body,{childList:true,subtree:true});
      };
      if(document.readyState==='complete') setTimeout(startCoax,450);
      else window.addEventListener('load',()=>setTimeout(startCoax,450),{once:true});
    }
    const tour = document.createElement('div');
    tour.id = 'hi-tour';
    if (footer && current >= 0) {
      const guide = current === 0 && document.getElementById('projektweg');
      (guide || footer).before(tour);
    }
    const panel = document.createElement('dialog');
    panel.id = 'hi-map';
    panel.setAttribute('aria-labelledby','hi-map-title');
    document.body.append(panel);
    const grid = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="1" y="1" width="6" height="6" rx="1.5"/><rect x="11" y="1" width="6" height="6" rx="1.5"/><rect x="1" y="11" width="6" height="6" rx="1.5"/><rect x="11" y="11" width="6" height="6" rx="1.5"/></svg>';
    const arrow = '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
    const photo = (i,size) => '<img alt="" loading="eager" fetchpriority="low" src="'+origin+'/premium-home/assets/services/'+pictures[i]+'-'+size+'.webp">';
    function attachPicker() {
      let header = document.querySelector('header:is(.site-header, .floating-header, .site-nav)');
      if (!header && document.querySelector('main.box')) {
        header = document.createElement('header');
        header.className = 'site-header hi-confirmation-header';
        const brand = document.createElement('a');
        brand.className = 'brand';
        brand.href = urls[0].href;
        const logo = document.createElement('img');
        logo.src = '/premium-home/assets/hotelinnovativ-logo.png';
        logo.alt = 'Hotelinnovativ';
        brand.append(logo);
        header.append(brand);
        document.querySelector('main.box').before(header);
      }
      if (!header || header.querySelector(':scope > .hi-header-picker')) return;
      header.querySelectorAll('.hi-picker, .solutions-trigger').forEach(element => element.remove());
      if (header.classList.contains('team-header')) {
        header.querySelector('nav a[href$="#solutions"]')?.remove();
      }
      const nav = header.querySelector(':scope > nav:not([data-site-language])');
      if (nav && !nav.classList.contains('hi-section-nav')) {
        const links = [...nav.children];
        const split = links.length === 1 ? 0 : Math.ceil(links.length / 2);
        const left = document.createElement('span');
        const right = document.createElement('span');
        left.className = 'hi-nav-left';
        right.className = 'hi-nav-right';
        links.forEach((link, index) => (index < split ? left : right).append(link));
        nav.classList.add('hi-section-nav');
        nav.append(left,right);
      }
      if (header.querySelector(':scope > :is(.mobile-menu, .menu-toggle, #menu)')) {
        header.classList.add('hi-has-local-menu');
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hi-header-picker';
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-controls', 'hi-map');
      button.innerHTML = grid + '<span></span>';
      button.querySelector('span').textContent = (solutionLabels[document.documentElement.lang.slice(0,2)] || solutionLabels.de)[0];
      button.addEventListener('click', () => panel.showModal());
      header.classList.add('hi-site-header');
      (header.querySelector(':scope > :is(.brand, .original-logo)') || header.firstElementChild)?.after(button);
      document.dispatchEvent(new Event('hotelinnovativ:header-ready'));
    }
    function render() {
      const lang = document.documentElement.lang.slice(0,2);
      const [home,network,next,all,close,back,title] = copy[lang] || copy.de;
      const [solutions,streams] = solutionLabels[lang] || solutionLabels.de;
      const team = {de:'Unser Team', en:'Our team', fr:'Notre équipe', it:'Il nostro team'}[lang] || 'Unser Team';
      const names = [home,'IPTV',streams,'Guest Journey','Digital Signage',network,'Service & Support'];
      const href = urls.map((u,i) => {
        const link = new URL(i===2 && lang!=='de' && copy[lang] ? '/'+lang+'/' : u, origin);
        if (copy[lang]) link.searchParams.set('lang',lang);
        return link.href;
      });
      const brand = document.querySelector('header.hi-site-header > a:is(.brand, .original-logo)');
      if (brand) {
        brand.href = href[0];
        brand.setAttribute('aria-label', 'Hotelinnovativ – ' + back);
      }
      const teamUrl = new URL('/team/',origin);
      teamUrl.searchParams.set('lang',lang);
      const n = subpage ? 5 : (current+1)%7;
      if (tour.isConnected) tour.innerHTML = '<a class="hi-next" href="'+(subpage?href[n]+'#coax':href[n])+'">'+photo(n||6,1536).replace('loading="eager" fetchpriority="low"','loading="lazy" decoding="async"')+'<span><small>'+(subpage?'Zurück zu':n?next+' &nbsp; / &nbsp; 0'+n+' — 06':back)+'</small>'+(n?names[n]:title)+'</span><i>'+arrow+'</i></a>'+
        '<button type="button" aria-haspopup="dialog" aria-controls="hi-map" aria-keyshortcuts="Alt+l">'+grid+all+'<kbd>Alt + L</kbd></button>';
      panel.innerHTML = '<div><h2 id="hi-map-title">'+all+'</h2><button type="button" aria-label="'+close+'">×</button></div><nav>'+
        names.slice(1).map((name,k)=>'<a href="'+href[k+1]+'" '+(!subpage && k+1===current?'aria-current="page"':'')+'>'+photo(k+1,480)+'<small>0'+(k+1)+'</small><span>'+name+'</span></a>').join('')+'</nav><div class="hi-map-links"><a href="'+href[0]+'">← &nbsp; '+home+'</a><a href="'+teamUrl.href+'">'+team+' &nbsp; ↗</a></div>';
      panel.querySelector('button').onclick = () => panel.close();
      const tourButton = tour.querySelector('button');
      if (tourButton) tourButton.onclick = () => panel.showModal();
      const headerLabel = document.querySelector('.hi-header-picker span');
      if (headerLabel) headerLabel.textContent = solutions;
    }
    function addSectionLinks() {
      panel.querySelector('.hi-map-sections')?.remove();
      const links = document.querySelectorAll('header .hi-section-nav a[href^="#"]');
      if (!links.length) return;
      const section = document.createElement('details');
      section.className = 'hi-map-sections';
      const summary = document.createElement('summary');
      summary.textContent = sectionLabels[document.documentElement.lang.slice(0,2)] || sectionLabels.de;
      section.append(summary);
      for (const source of links) {
        const link = document.createElement('a');
        link.href = source.hash;
        link.textContent = source.textContent;
        link.addEventListener('click', event => {
          event.preventDefault();
          panel.close();
          location.hash = link.hash;
        });
        section.append(link);
      }
      panel.querySelector('.hi-map-links').before(section);
    }
    attachPicker();
    render();
    window.addEventListener('load',attachPicker,{once:true});
    new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    panel.addEventListener('click', e => {
      if(e.target.closest('[aria-current]')) { e.preventDefault(); panel.close(); window.scrollTo(0,0); }
      if(e.target === panel){ const r=panel.getBoundingClientRect(); if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) panel.close(); }
    });
    panel.addEventListener('toggle', () => { if (panel.open) addSectionLinks(); });
    document.addEventListener('keydown', e => {
      if(e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyL' && !e.repeat && !document.querySelector('dialog[open]')) {
        e.preventDefault(); panel.showModal();
      }
    });
  }

  function afterLoad() {
    const mount = () => requestAnimationFrame(() => requestAnimationFrame(initialize));
    if (/^\/netzwerk\/?$/.test(location.pathname) && !document.documentElement.hasAttribute('data-hi-network-ready')) {
      const pending = setTimeout(mount, 2500);
      document.addEventListener('hotelinnovativ:network-ready', () => {
        clearTimeout(pending);
        mount();
      }, { once: true });
    } else {
      mount();
    }
  }
  if (document.readyState === 'complete') afterLoad();
  else window.addEventListener('load',afterLoad,{once:true});
})();

