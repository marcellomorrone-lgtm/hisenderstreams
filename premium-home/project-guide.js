const guide = document.querySelector('.project-guide');

if (guide) {
  const group = guide.querySelector('.guide-choices');
  const buttons = [...group.querySelectorAll('button')];
  const activate = button => {
    for (const choice of buttons) {
      const selected = choice === button;
      choice.setAttribute('aria-pressed', String(selected));
      document.getElementById(choice.getAttribute('aria-controls')).hidden = !selected;
    }
  };
  activate(buttons[0]);
  group.hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => activate(button)));

  const labels = [...document.querySelectorAll('[data-guide]')];
  const german = labels.map(label => label.textContent);
  const translations = {
    en: [
      'Find the right solutions ↓', 'What would you like to improve at your hotel?',
      'Guest experience', 'Hotel TV', 'Hotel infrastructure',
      'From first contact to check-out', 'Connect arrival, stay and departure', 'Guide guests and highlight hotel offers',
      'Make more of the in-room TV', 'Bring hotel information, casting and TV together', 'TV channel streams', 'Tailor your channel lineup to your guests',
      'Keep your hotel running', 'Improve Wi-Fi and assess existing cabling', 'Network', 'Choose support and response times for your hotel'
    ],
    fr: [
      'Trouver les solutions adaptées ↓', 'Que souhaitez-vous améliorer dans votre hôtel ?',
      'Parcours client', 'Télévision hôtelière', 'Infrastructure',
      'Du premier contact au départ', 'Accompagner l’arrivée, le séjour et le départ', 'Orienter les hôtes et mettre en avant vos offres',
      'Tirer le meilleur parti du téléviseur', 'Réunir les infos de l’hôtel, le casting et la TV', 'Flux de chaînes TV', 'Adapter les chaînes à vos hôtes',
      'Assurer la continuité de votre activité', 'Améliorer le Wi-Fi et évaluer le câblage existant', 'Réseau', 'Choisir une assistance et des délais d’intervention adaptés'
    ],
    it: [
      'Trova le soluzioni adatte ↓', 'Cosa desiderate migliorare nel vostro hotel?',
      'Esperienza degli ospiti', 'TV in camera', 'Infrastruttura',
      'Dal primo contatto al check-out', 'Accompagnare gli ospiti dall’arrivo alla partenza', 'Orientare gli ospiti e dare visibilità alle offerte',
      'Valorizzare la TV in camera', 'Riunire informazioni, casting e TV', 'Stream di canali TV', 'Scegliere i canali adatti ai vostri ospiti',
      'Garantire la continuità operativa', 'Migliorare il Wi-Fi e valutare il cablaggio esistente', 'Rete', 'Scegliere assistenza e tempi d’intervento adatti'
    ]
  };
  // The link descriptions and solution names follow the order of their HTML elements.
  const keys = ['jump','title','welcome','entertainment','infrastructure','welcomeTitle','journey','signage',
    'entertainmentTitle','iptv','streamsName','streams','infrastructureTitle','network','networkName','support'];
  const localize = () => {
    const copy = translations[document.documentElement.lang.slice(0, 2)];
    labels.forEach((label, index) => {
      label.textContent = copy?.[keys.indexOf(label.dataset.guide)] ?? german[index];
    });
  };
  new MutationObserver(localize).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
  localize();
}
