(() => {
  const script = document.currentScript;
  const origin = new URL(script.src).origin;
  const local = origin === 'http://127.0.0.1:8096';
  const paths = ['/premium-home/', '/iptv-system/', '/?design=20260720v6', '/guest-journey-3d/',
    '/digital-signage/',
    '/netzwerk/', '/service-support/'];
  const urls = paths.map(path => new URL(path, origin));
  const coax = local ? 'http://127.0.0.1:8097/' : 'https://coax.hotelinnovativ.tech/';
  const subpage = location.origin === new URL(coax).origin;
  const current = subpage ? 5 : urls.findIndex(u => u.origin === location.origin && u.pathname === location.pathname.replace(/(index\.html)?$/, '').replace(/\/?$/, '/'));
  if (current < 0 || document.getElementById('hi-tour')) return;
  const pictures = ['','iptv','streams','journey','signage','network','service'];
  const copy = {
    de:['Startseite','Netzwerk','Nächste Lösung','Alle Lösungen','Schliessen','Zur Startseite','Sechs Themen. Ein Partner.'],
    en:['Home','Network','Next solution','All solutions','Close','Back to home','Six topics. One partner.'],
    fr:['Accueil','Réseau','Solution suivante','Toutes les solutions','Fermer','Retour à l’accueil','Six thèmes. Un partenaire.'],
    it:['Home','Rete','Prossima soluzione','Tutte le soluzioni','Chiudi','Torna alla home','Sei temi. Un partner.']
  };
  const footer = document.querySelector('footer.corporate-footer');
  if (!footer) return;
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
  footer.before(tour);
  const panel = document.createElement('dialog');
  panel.id = 'hi-map';
  panel.setAttribute('aria-labelledby','hi-map-title');
  document.body.append(panel);
  const grid = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="1" y="1" width="6" height="6" rx="1.5"/><rect x="11" y="1" width="6" height="6" rx="1.5"/><rect x="1" y="11" width="6" height="6" rx="1.5"/><rect x="11" y="11" width="6" height="6" rx="1.5"/></svg>';
  const arrow = '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
  const photo = (i,size) => '<img alt="" loading="eager" fetchpriority="low" src="'+origin+'/premium-home/assets/services/'+pictures[i]+'-'+size+'.webp">';
  function render() {
    const lang = document.documentElement.lang.slice(0,2);
    const [home,network,next,all,close,back,title] = copy[lang] || copy.de;
    const names = [home,'IPTV','TV-Senderstreams','Guest Journey','Digital Signage',network,'Service & Support'];
    const href = urls.map((u,i) => {
      const link = new URL(u);
      if ([0,6].includes(i) && copy[lang]) link.searchParams.set('lang',lang);
      return link.href;
    });
    const n = subpage ? 5 : (current+1)%7;
    tour.innerHTML = '<a class="hi-next" href="'+(subpage?href[n]+'#coax':href[n])+'">'+photo(n||6,1536)+'<span><small>'+(subpage?'Zurück zu':n?next+' &nbsp; / &nbsp; 0'+n+' — 06':back)+'</small>'+(n?names[n]:title)+'</span><i>'+arrow+'</i></a>'+
      '<button type="button" aria-haspopup="dialog" aria-controls="hi-map" aria-keyshortcuts="Alt+l">'+grid+all+'<kbd>Alt + L</kbd></button>';
    panel.innerHTML = '<div><h2 id="hi-map-title">'+all+'</h2><button type="button" aria-label="'+close+'">×</button></div><nav>'+
      names.slice(1).map((name,k)=>'<a href="'+href[k+1]+'" '+(!subpage && k+1===current?'aria-current="page"':'')+'>'+photo(k+1,480)+'<small>0'+(k+1)+'</small><span>'+name+'</span></a>').join('')+'</nav><a href="'+href[0]+'">← &nbsp; '+home+'</a>';
    panel.querySelector('button').onclick = () => panel.close();
    tour.querySelector('button').onclick = () => panel.showModal();
  }
  render();
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  panel.addEventListener('click', e => {
    if(e.target.closest('[aria-current]')) { e.preventDefault(); panel.close(); window.scrollTo(0,0); }
    if(e.target === panel){ const r=panel.getBoundingClientRect(); if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) panel.close(); }
  });
  document.addEventListener('keydown', e => {
    if(e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyL' && !e.repeat && !document.querySelector('dialog[open]')) {
      e.preventDefault(); panel.showModal();
    }
  });
})();

