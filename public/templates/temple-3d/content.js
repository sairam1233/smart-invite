/* All words on the invitation.
   - A real client: the wrapper page hands over src/data/clients/<slug>/invite.json (see WeddingTemple3D).
   - Opened directly from the gallery: the SAMPLE below is shown and nothing is saved.
   The page is in English. For a family who wants it all in Telugu: give the details in "te" and set "lang": "te". */
(() => {
  const SAMPLE = {
    couple: {
      groom: 'Karthik', bride: 'Ananya',
      groomParents: 'Son of Smt. Lakshmi and Sri Venkateswara Rao',
      brideParents: 'Daughter of Smt. Padma and Sri Srinivasa Murthy',
    },
    ceremony: { date: '14 February 2027', day: 'Sunday', time: '9:15 in the morning', timestamp: '2027-02-14T09:15:00+05:30' },
    venue: {
      name: 'Sri Lakshmi Kalyana Mandapam', address: 'Temple Street, Vijayawada, Andhra Pradesh',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Vijayawada',
    },
    events: [
      { name: 'Haldi', date: 'Friday, 12 February', time: '10:00 in the morning', note: 'Please wear yellow', photo: 'stage' },
      { name: 'Mehndi', date: 'Saturday, 13 February', time: '5:00 in the evening', note: 'Music and dinner', photo: 'mehndi' },
      { name: 'Muhurtham', date: 'Sunday, 14 February', time: '9:15 in the morning', note: 'Lunch follows', photo: 'muhurtham' },
      { name: 'Reception', date: 'Sunday, 14 February', time: '7:00 in the evening', note: 'Dinner with both families', photo: 'reception' },
    ],
    assets: {
      groomPhoto: 'photos/groom.webp', bridePhoto: 'photos/bride.webp',
      gallery: ['photos/couple-1.webp', 'photos/couple-2.webp', 'photos/couple-3.webp'],
      music: '/template-assets/wedding-aanya-arjun/wedding-harp.mp3',
    },
    te: {
      couple: {
        groom: 'కార్తీక్', bride: 'అనన్య',
        groomParents: 'శ్రీమతి లక్ష్మి, శ్రీ వెంకటేశ్వరరావు గార్ల కుమారుడు',
        brideParents: 'శ్రీమతి పద్మ, శ్రీ శ్రీనివాసమూర్తి గార్ల కుమార్తె',
      },
      ceremony: { date: '14 ఫిబ్రవరి 2027', day: 'ఆదివారం', time: 'ఉదయం 9:15 గంటలకు' },
      venue: { name: 'శ్రీ లక్ష్మి కళ్యాణ మండపం', address: 'గుడి వీధి, విజయవాడ, ఆంధ్రప్రదేశ్' },
      events: [
        { name: 'హల్దీ', date: 'శుక్రవారం, 12 ఫిబ్రవరి', time: 'ఉదయం 10:00 గంటలకు', note: 'దయచేసి పసుపు రంగు దుస్తులు ధరించండి' },
        { name: 'మెహందీ', date: 'శనివారం, 13 ఫిబ్రవరి', time: 'సాయంత్రం 5:00 గంటలకు', note: 'సంగీతం, విందు' },
        { name: 'ముహూర్తం', date: 'ఆదివారం, 14 ఫిబ్రవరి', time: 'ఉదయం 9:15 గంటలకు', note: 'తర్వాత భోజనం' },
        { name: 'రిసెప్షన్', date: 'ఆదివారం, 14 ఫిబ్రవరి', time: 'సాయంత్రం 7:00 గంటలకు', note: 'రెండు కుటుంబాలతో విందు' },
      ],
    },
    wishes: [
      { name: 'Ravi and Sunitha', message: 'Wishing you both a long and happy life together.' },
      { name: 'Meena', message: 'So happy for you! See you at the temple.' },
      { name: 'Suresh uncle', message: 'Our blessings are always with you.' },
    ],
  };

  const WORDS = {
    en: {
      weddingOf: 'The wedding of', invited: 'You are warmly invited', scroll: 'Scroll down to enter', wait: 'Preparing the temple…', close: 'Close', more: 'Scroll to meet our families',
      atTemple: 'Join us at the temple', comeIn: ['Come in, our families', 'are waiting for you'], comeInSmall: ['Come in,', 'our families are', 'waiting for you'],
      light: 'Light the lamp', toSee: 'to see our wedding date', ourDay: 'Our wedding day',
      familiesTitle: 'Our families invite you', familiesText: 'With the blessings of our parents and elders, we are getting married. Please come with your family and bless us.',
      days: 'days to go', day: 'day to go', hours: 'hours', minutes: 'minutes', today: 'Today is our wedding day', married: 'Thank you for your blessings',
      eventsTitle: 'The celebrations', venueTitle: 'Where to come', map: 'Open in Google Maps',
      photosTitle: 'The two of us', photo: 'Photo of the couple',
      rsvpTitle: 'Will you come?', rsvpText: 'Your answer helps our families prepare for you.',
      name: 'Your name', yes: 'Yes, I will come', no: 'Sorry, I cannot', guests: 'How many people?', send: 'Send my answer', sending: 'Sending…',
      needName: 'Please write your name.', needAnswer: 'Please choose yes or no.', needWish: 'Please write a short blessing.',
      thankYou: 'Thank you', thanksYes: 'We are so happy you are coming.', thanksNo: 'We will miss you.',
      sampleSent: 'This is a sample, so nothing was sent.', failed: 'It was not sent. Please check your internet and try again.', closed: 'This invitation is not taking answers right now.', busy: 'Too many tries. Please wait one minute and try again.',
      wishesTitle: 'Your blessings', wishesText: 'Write a few words for the couple. Everyone who opens this invitation can read them.', wish: 'Your blessing', sendWish: 'Send my blessing', wishThanks: 'Your blessing means so much to us.', noWishes: 'Be the first to bless the couple.',
      endTitle: 'We look forward to seeing you', musicOn: 'Play music', musicOff: 'Stop music',
      and: '&', title: 'Wedding invitation',
    },
    te: {
      weddingOf: 'శుభ వివాహం', invited: 'మీకు మా సాదర ఆహ్వానం', scroll: 'లోపలికి రావడానికి కిందికి జరపండి', wait: 'ఆలయం సిద్ధమవుతోంది…', close: 'మూసివేయి', more: 'మా కుటుంబాలను కలవడానికి కిందికి జరపండి',
      atTemple: 'ఆలయానికి విచ్చేయండి', comeIn: ['లోపలికి రండి, మా కుటుంబాలు', 'మీ కోసం ఎదురుచూస్తున్నాయి'], comeInSmall: ['లోపలికి రండి,', 'మా కుటుంబాలు మీ కోసం', 'ఎదురుచూస్తున్నాయి'],
      light: 'దీపం వెలిగించండి', toSee: 'మా పెళ్లి తేదీ చూడండి', ourDay: 'మా పెళ్లి రోజు',
      familiesTitle: 'మా కుటుంబాల ఆహ్వానం', familiesText: 'మా తల్లిదండ్రులు, పెద్దల ఆశీస్సులతో మేము వివాహం చేసుకుంటున్నాము. మీరు కుటుంబ సమేతంగా విచ్చేసి మమ్మల్ని ఆశీర్వదించండి.',
      days: 'రోజులు ఉన్నాయి', day: 'రోజు ఉంది', hours: 'గంటలు', minutes: 'నిమిషాలు', today: 'ఈ రోజే మా పెళ్లి', married: 'మీ ఆశీస్సులకు ధన్యవాదాలు',
      eventsTitle: 'వేడుకలు', venueTitle: 'వేదిక', map: 'గూగుల్ మ్యాప్స్‌లో చూడండి',
      photosTitle: 'మేమిద్దరం', photo: 'జంట ఫోటో',
      rsvpTitle: 'మీరు వస్తున్నారా?', rsvpText: 'మీ సమాధానం మా ఏర్పాట్లకు సహాయపడుతుంది.',
      name: 'మీ పేరు', yes: 'అవును, వస్తాను', no: 'క్షమించండి, రాలేను', guests: 'ఎంత మంది వస్తారు?', send: 'సమాధానం పంపండి', sending: 'పంపుతున్నాం…',
      needName: 'దయచేసి మీ పేరు రాయండి.', needAnswer: 'దయచేసి అవును లేదా కాదు ఎంచుకోండి.', needWish: 'దయచేసి మీ ఆశీస్సులు రాయండి.',
      thankYou: 'ధన్యవాదాలు', thanksYes: 'మీరు వస్తున్నందుకు మాకు చాలా సంతోషం.', thanksNo: 'మిమ్మల్ని మిస్ అవుతాము.',
      sampleSent: 'ఇది నమూనా మాత్రమే, ఏమీ పంపబడలేదు.', failed: 'పంపబడలేదు. ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.', closed: 'ఈ ఆహ్వానం ప్రస్తుతం సమాధానాలు తీసుకోవడం లేదు.', busy: 'చాలాసార్లు ప్రయత్నించారు. ఒక నిమిషం ఆగి మళ్లీ ప్రయత్నించండి.',
      wishesTitle: 'మీ ఆశీస్సులు', wishesText: 'జంట కోసం కొన్ని మాటలు రాయండి. ఈ ఆహ్వానం చూసే అందరూ వాటిని చదవగలరు.', wish: 'మీ ఆశీస్సులు', sendWish: 'ఆశీస్సులు పంపండి', wishThanks: 'మీ ఆశీస్సులు మాకు ఎంతో విలువైనవి.', noWishes: 'మొదటి ఆశీస్సులు మీవే కావాలి.',
      endTitle: 'మీ రాక కోసం ఎదురుచూస్తుంటాము', musicOn: 'సంగీతం వినండి', musicOff: 'సంగీతం ఆపండి',
      and: '&', title: 'వివాహ ఆహ్వానం',
    },
  };

  let given = null;
  try { given = JSON.parse(window.frameElement.dataset.invite) } catch { /* opened directly: show the sample */ }
  const base = given || SAMPLE;
  const invite = window.invite = {
    sample: !given, slug: base.slug, lang: base.te && base.lang === 'te' ? 'te' : 'en', wishes: given ? [] : SAMPLE.wishes,
    word: k => WORDS[invite.lang][k],
    /** the couple's details in the language now showing; anything not translated stays in English */
    get data() {
      const te = invite.lang === 'te' ? base.te : null; if (!te) return base;
      return { ...base, couple: { ...base.couple, ...te.couple }, ceremony: { ...base.ceremony, ...te.ceremony }, venue: { ...base.venue, ...te.venue }, events: base.events?.map((e, i) => ({ ...e, ...te.events?.[i] })) };
    },
    /** fill every plain word on the page: data-t = a word from the list above, data-v = one of the couple's details */
    fill() {
      const d = invite.data; document.documentElement.lang = invite.lang; document.title = `${d.couple.groom} & ${d.couple.bride} | ${invite.word('title')}`;
      document.querySelectorAll('[data-t]').forEach(e => { e.textContent = invite.word(e.dataset.t) });
      document.querySelectorAll('[data-v]').forEach(e => { const v = e.dataset.v.split('.').reduce((o, k) => o?.[k], d); e.textContent = v || ''; e.hidden = !v });
      const h = document.querySelector('h1'); h.style.fontSize = ''; // long names: shrink until they fit
      for (let s = parseFloat(getComputedStyle(h).fontSize); h.scrollWidth > h.clientWidth && s > 34; s -= 3) h.style.fontSize = s + 'px';
    },
  };
})();
