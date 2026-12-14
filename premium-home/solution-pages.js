(() => {
  const currency = amount => new Intl.NumberFormat(document.documentElement.lang, {
    style: 'currency', currency: 'CHF', maximumFractionDigits: 0,
  }).format(amount);
  const bound = (value, min, max) => Math.max(min, Math.min(max, Number(value) || min));
  const roomCalculator = document.querySelector('[data-calc]');
  if (roomCalculator) {
    const controls = name => roomCalculator.querySelector(`[name="${name}"]`);
    const result = (key, value) => {
      roomCalculator.querySelector(`[data-result="${key}"]`).textContent = value;
    };
    const calculate = () => {
      if (roomCalculator.dataset.calc === 'coax') {
        const rooms = bound(controls('rooms').value, 20, 300);
        result('rooms', rooms);
        result('coax', currency(rooms * 225));
        result('lan', `${currency(rooms * 600)}–${currency(rooms * 800)}`);
        result('saving', currency(rooms * 575));
        return;
      }
      const rooms = bound(controls('rooms').value, 1, 1000);
      const occupancy = bound(controls('occupancy').value, 10, 100);
      const price = bound(controls('adr').value, 50, 1500);
      const stay = bound(controls('stay').value, 1, 14);
      const extras = roomCalculator.querySelectorAll('[name="extra"]:checked').length;
      const base = rooms * 108.25 * 12 * occupancy / 70
        * bound(0.65 + price / 180 * 0.35, 0.7, 1.45)
        * bound(2.2 / stay, 0.75, 1.25) * (0.55 + extras / 6 * 0.45);
      result('lower', currency(base));
      result('real', currency(base * 1.25));
      result('upper', currency(base * 1.35));
    };
    roomCalculator.addEventListener('input', calculate);
    document.addEventListener('hotelinnovativ:language', calculate);
    calculate();
  }

  const form = document.querySelector('[data-channel-form]');
  if (form) {
    const channels = window.channelData || [];
    const list = document.querySelector('[data-channel-results]');
    const status = document.querySelector('[data-channel-status]');
    const more = document.querySelector('[data-channel-more]');
    const language = form.elements.language;
    let limit = 24;
    const displayLanguage = code => {
      try { return new Intl.DisplayNames([document.documentElement.lang],{type:'language'}).of(code) || code; }
      catch { return code; }
    };
    const updateLanguageOptions = () => {
      const selected = language.value;
      const all = window.solutionTranslations[document.documentElement.lang.slice(0,2)].filterAll;
      const codes = [...new Set(channels.map(c => c.language).filter(Boolean))];
      language.replaceChildren(new Option(all,''));
      codes.sort((a,b)=>displayLanguage(a).localeCompare(displayLanguage(b)));
      codes.forEach(code=>language.add(new Option(displayLanguage(code),code)));
      language.value = selected;
    };
    const render = () => {
      const query = form.elements.query.value.trim().toLocaleLowerCase();
      const matched = channels.filter(channel =>
        (!query || [channel.name, channel.number, channel.badge].some(v=>String(v || '').toLocaleLowerCase().includes(query))) &&
        (!form.elements.type.value || channel.type === form.elements.type.value) &&
        (!form.elements.package.value || channel.packages.includes(form.elements.package.value)) &&
        (!language.value || channel.language === language.value));
      const words = window.solutionTranslations[document.documentElement.lang.slice(0,2)];
      status.textContent = matched.length ? `${matched.length} ${words.resultChannels}` : words.noChannels;
      list.replaceChildren(...matched.slice(0,limit).map(channel=>{
        const row = document.createElement('li');
        const fallback = document.createElement('span');
        fallback.className = 'channel-logo-fallback';
        fallback.textContent = channel.badge || channel.type.toUpperCase();
        if (channel.logo) {
          const image = document.createElement('img');
          image.alt = '';
          image.loading = 'lazy';
          image.addEventListener('error',()=>image.replaceWith(fallback),{once:true});
        image.src = '../' + channel.logo.replace(/^\//,'');
          row.append(image);
        } else row.append(fallback);
        const details = document.createElement('div');
        details.textContent = channel.name;
        const meta = document.createElement('small');
        meta.textContent = [channel.type.toUpperCase(),channel.language && displayLanguage(channel.language)].filter(Boolean).join(' · ');
        details.append(meta);
        row.append(details);
        return row;
      }));
      more.hidden = matched.length <= limit;
    };
    form.addEventListener('input',()=>{limit=24;render();});
    form.addEventListener('submit',e=>e.preventDefault());
    form.addEventListener('reset',()=>requestAnimationFrame(()=>{limit=24;render();}));
    more.addEventListener('click',()=>{limit+=24;render();});
    document.addEventListener('hotelinnovativ:language',()=>{updateLanguageOptions();render();});
    updateLanguageOptions();
    render();
  }

  const inquiry = document.querySelector('[data-inquiry]');
  if (inquiry) inquiry.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(inquiry);
    const subject = `${inquiry.dataset.subject} – ${data.get('hotel')}`;
    const body = [data.get('hotel'), data.get('name'), data.get('email'), data.get('phone'), '', data.get('message')].join('\n');
    inquiry.querySelector('[data-inquiry-status]').hidden = false;
    window.location.href = `mailto:sales@hotelinnovativ.ch?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
