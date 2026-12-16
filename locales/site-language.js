(() => {
  const languages = { de: 'Deutsch', en: 'English', fr: 'Français', it: 'Italiano' };
  const labels = { de: 'Sprache wählen', en: 'Choose language', fr: 'Choisir la langue', it: 'Scegli la lingua' };
  const tvRoutes = { '/en/': 'en', '/fr/': 'fr', '/it/': 'it', '/tv-senderstreams/': 'de' };
  const portfolio = new Set(['/', '/premium-home/', '/iptv-system/', '/guest-journey/', '/guest-journey-3d/', '/digital-signage/', '/netzwerk/', '/netzwerk-service/', '/service-support/', '/team/', '/danke/']);
  const hasLanguage = value => Object.hasOwn(languages, value);
  const path = location.pathname.replace(/\/?$/, '/');
  const nativeButtons = [...document.querySelectorAll('button[data-lang]')];
  const isTv = Boolean(tvRoutes[path] || document.querySelector('link[hreflang]') && !nativeButtons.length);
  const onBrandedSite = location.hostname === 'hotelinnovativ.pages.dev' || path === '/tv-senderstreams/';
  const excluded = 'script, style, noscript, svg, code, .hotel-logo, .partner-logo, [data-site-language]';
  const attributes = ['title', 'aria-label', 'alt', 'placeholder', 'aria-valuetext'];
  const normalize = text => text.trim().replace(/\s+/g, ' ');
  const originals = new WeakMap();
  const mailSubjects = new WeakMap();
  const catalogs = new Map();
  let language;
  let words;
  let picker;
  let generation = 0;
  let started = false;

  function remember(value) {
    try { localStorage.setItem('hi-language', value); } catch {}
  }

  function updatePicker() {
    if (!picker) return;
    picker.setAttribute('aria-label', labels[language]);
    picker.value = language;
  }

  function chosenLanguage() {
    const query = new URLSearchParams(location.search).get('lang');
    if (hasLanguage(query)) return query;
    try {
      const stored = localStorage.getItem('hi-language');
      if (hasLanguage(stored)) return stored;
    } catch {}
    const browser = navigator.language.slice(0, 2);
    return hasLanguage(browser) ? browser : 'de';
  }

  function setLink(anchor) {
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#') || anchor.closest('[data-site-language]')) return;
    if (href.startsWith('mailto:')) {
      const url = new URL(href);
      const subject = url.searchParams.get('subject');
      if (subject) {
        const previous = mailSubjects.get(anchor);
        const source = previous?.rendered === subject ? previous.original : subject;
        const next = translate(source);
        mailSubjects.set(anchor, { original: source, rendered: next });
        if (next !== subject) {
          url.searchParams.set('subject', next);
          anchor.setAttribute('href', url.href);
        }
      }
      return;
    }
    const url = new URL(href, location.href);
    const route = url.pathname.replace(/\/?$/, '/');
    const legacy = url.hostname === 'hisenderstreams.pages.dev';
    if (url.origin !== location.origin && !legacy) return;
    const isTvLink = route in tvRoutes || url.searchParams.has('design');
    if (!portfolio.has(route) && !isTvLink) return;
    if (isTvLink) {
      if (isTv) return;
      url.pathname = language === 'de' ? (onBrandedSite ? '/tv-senderstreams/' : '/') : '/' + language + '/';
      url.searchParams.delete('design');
    }
    if (onBrandedSite && route === '/premium-home/') url.pathname = '/';
    url.searchParams.set('lang', language);
    const next = url.pathname + url.search + url.hash;
    if (next !== href) anchor.setAttribute('href', next);
  }

  function translate(text) {
    const key = normalize(text);
    if (!key || !words) return text;
    let value = Object.hasOwn(words, key) ? words[key] : key;
    const count = key.match(/^(\d+) von (\d+)$/);
    if (value === key && count) {
      value = { en: '$1 of $2', fr: '$1 sur $2', it: '$1 di $2' }[language].replace('$1', count[1]).replace('$2', count[2]);
    }
    if (value === key && /^\d\d\.\d\d Uhr$/.test(key)) value = key.slice(0, 5).replace('.', ':');
    if (value === key && key.startsWith('Anfrage für ')) {
      value = { en: 'Enquiry for ', fr: 'Demande pour ', it: 'Richiesta per ' }[language] + key.slice(12);
    }
    const email = key.match(/^E-Mail für (.+) an (\S+@\S+)$/);
    if (value === key && email) {
      value = {
        en: 'Email for ' + email[1] + ' at ' + email[2],
        fr: 'Envoyer un e-mail à ' + email[1] + ' sur ' + email[2],
        it: 'Scrivi a ' + email[1] + ' all’indirizzo ' + email[2],
      }[language];
    }
    return value === key ? text : text.replace(/\S[\s\S]*\S|\S/, value);
  }

  function localize(node) {
    const element = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
    if (!element || element.nodeType !== Node.ELEMENT_NODE || element.closest(excluded)) return;
    const fields = originals.get(node) || {};
    const visit = (field, current, write) => {
      const previous = fields[field];
      const original = previous && previous.rendered === current ? previous.original : current;
      const rendered = translate(original);
      if (rendered !== current) write(rendered);
      if (original !== rendered || previous) fields[field] = { original, rendered };
    };
    if (node.nodeType === Node.TEXT_NODE) {
      visit('text', node.data, value => { node.data = value; });
    } else {
      for (const field of attributes) {
        if (element.hasAttribute(field)) visit(field, element.getAttribute(field), value => element.setAttribute(field, value));
      }
      if (element.matches('a[href]')) setLink(element);
    }
    if (Object.keys(fields).length) originals.set(node, fields);
  }

  function scan(root) {
    localize(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) localize(walker.currentNode);
  }

  async function apply(value) {
    language = value;
    remember(value);
    const request = ++generation;
    document.querySelectorAll('a[href]').forEach(setLink);
    updatePicker();
    if (value === 'de' || isTv && value === (tvRoutes[path] || 'de') && value !== 'de') {
      words = null;
    } else {
      try {
        if (!catalogs.has(value)) {
          catalogs.set(value, fetch('/locales/' + value + '.json').then(response => {
            if (!response.ok) throw new Error('Language file unavailable');
            return response.json();
          }).catch(error => {
            catalogs.delete(value);
            throw error;
          }));
        }
        const dictionary = await catalogs.get(value);
        if (request !== generation) return;
        words = dictionary;
      } catch {
        if (request !== generation) return;
        words = null;
        document.documentElement.lang = 'de-CH';
        language = 'de';
        remember('de');
        updatePicker();
      }
    }
    document.documentElement.lang = language === 'de' ? 'de-CH' : language;
    const title = document.querySelector('title');
    if (title?.firstChild) localize(title.firstChild);
    const metadata = document.querySelector('meta[name="description"]');
    if (metadata) {
      const original = metadata.dataset.originalDescription || metadata.content;
      metadata.dataset.originalDescription = original;
      metadata.content = translate(original);
    }
    scan(document.body);
  }

  function start() {
    if (started) return;
    started = true;
    if (!nativeButtons.length && !isTv) {
      picker = document.createElement('select');
      picker.className = 'site-language';
      picker.dataset.siteLanguage = '';
      for (const [value, name] of Object.entries(languages)) {
        const option = new Option(value.toUpperCase(), value);
        option.lang = value;
        option.title = name;
        picker.add(option);
      }
      picker.addEventListener('change', () => {
        const url = new URL(location.href);
        url.searchParams.set('lang', picker.value);
        location.assign(url);
      });
      const main = document.querySelector('main');
      if (main) main.before(picker);
      else document.body.prepend(picker);
      function placeInHeader() {
        const header = document.querySelector('header:has(> .hi-header-picker)');
        if (header && picker.parentElement !== header) header.append(picker);
      }
      placeInHeader();
      document.addEventListener('hotelinnovativ:header-ready', placeInHeader);
    }
    if (nativeButtons.length) {
      document.addEventListener('hotelinnovativ:language', event => {
        if (hasLanguage(event.detail)) apply(event.detail);
      });
      for (const button of nativeButtons) button.addEventListener('click', () => {
        if (hasLanguage(button.dataset.lang) && button.dataset.lang !== language) apply(button.dataset.lang);
      });
    }
    const initial = isTv ? tvRoutes[path] || 'de' : chosenLanguage();
    if (!isTv && !nativeButtons.length) {
      const url = new URL(location.href);
      url.searchParams.set('lang', initial);
      history.replaceState(history.state, '', url);
    }
    apply(initial);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'childList') for (const node of record.addedNodes) scan(node);
        else localize(record.target);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['href', ...attributes] });
  }
  function afterLoad() {
    const mount = () => requestAnimationFrame(() => requestAnimationFrame(start));
    if (path === '/netzwerk/' && !document.documentElement.hasAttribute('data-hi-network-ready')) {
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
  else addEventListener('load', afterLoad, { once: true });
})();
