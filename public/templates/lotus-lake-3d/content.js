/* All words on the invitation.
   - A real client: the wrapper page hands over src/data/clients/<slug>/invite.json (see WeddingLotusLake3D).
   - Opened directly from the gallery: the SAMPLE below is shown and nothing is saved.
   The page is in English. For a family who wants it all in Telugu: give the details in "te" and set "lang": "te".
   Every part of the journey comes from these details: leave one out (no photographs, no parents, two events or six) and the boat simply does not stop there. */
(() => {
  const PHOTOS = '../temple-3d/photos/';
  const SAMPLE = {
    couple: { bride: 'Meera', groom: 'Rohan', brideParents: 'Daughter of Smt. Kavitha and Sri Raghunath', groomParents: 'Son of Smt. Sudha and Sri Prabhakar' },
    ceremony: { date: '14 February 2027', day: 'Sunday', time: '9:15 in the morning', timestamp: '2027-02-14T09:15:00+05:30' },
    venue: { name: 'Lotus Lake Kalyana Mandapam', address: 'Lake Road, Vijayawada, Andhra Pradesh', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Vijayawada' },
    events: [
      { name: 'Haldi', date: 'Friday, 12 February', time: '10:00 in the morning', note: 'Please wear yellow', photo: 'stage' },
      { name: 'Mehndi', date: 'Saturday, 13 February', time: '5:00 in the evening', note: 'Music and dinner', photo: 'mehndi' },
      { name: 'Muhurtham', date: 'Sunday, 14 February', time: '9:15 in the morning', note: 'Lunch follows', photo: 'muhurtham' },
      { name: 'Reception', date: 'Sunday, 14 February', time: '7:00 in the evening', note: 'Dinner with both families', photo: 'reception' },
    ],
    assets: { groomPhoto: PHOTOS + 'groom.webp', bridePhoto: PHOTOS + 'bride.webp', gallery: [PHOTOS + 'couple-1.webp', PHOTOS + 'couple-2.webp', PHOTOS + 'couple-3.webp'] },
    te: {
      couple: { bride: 'మీరా', groom: 'రోహన్', brideParents: 'శ్రీమతి కవిత, శ్రీ రఘునాథ్ గార్ల కుమార్తె', groomParents: 'శ్రీమతి సుధ, శ్రీ ప్రభాకర్ గార్ల కుమారుడు' },
      ceremony: { date: '14 ఫిబ్రవరి 2027', day: 'ఆదివారం', time: 'ఉదయం 9:15 గంటలకు' },
      venue: { name: 'లోటస్ లేక్ కళ్యాణ మండపం', address: 'లేక్ రోడ్, విజయవాడ, ఆంధ్రప్రదేశ్' },
      events: [
        { name: 'హల్దీ', date: 'శుక్రవారం, 12 ఫిబ్రవరి', time: 'ఉదయం 10:00 గంటలకు', note: 'దయచేసి పసుపు రంగు దుస్తులు ధరించండి' },
        { name: 'మెహందీ', date: 'శనివారం, 13 ఫిబ్రవరి', time: 'సాయంత్రం 5:00 గంటలకు', note: 'సంగీతం, విందు' },
        { name: 'ముహూర్తం', date: 'ఆదివారం, 14 ఫిబ్రవరి', time: 'ఉదయం 9:15 గంటలకు', note: 'తర్వాత భోజనం' },
        { name: 'రిసెప్షన్', date: 'ఆదివారం, 14 ఫిబ్రవరి', time: 'సాయంత్రం 7:00 గంటలకు', note: 'రెండు కుటుంబాలతో విందు' },
      ],
    },
    wishes: [
      { name: 'Ravi and Sunitha', message: 'Wishing you both a long and happy life together.' },
      { name: 'Meena', message: 'So happy for you! See you at the lake.' },
      { name: 'Suresh uncle', message: 'Our blessings are always with you.' },
    ],
  };

  const WORDS = {
    en: {
      together: 'Together with their families', weds: 'weds', scroll: 'Scroll to start the boat', wait: 'Getting the boat ready…', close: 'Close',
      come: 'Come with us across the lotus lake', welcome: 'Our families welcome you', ring: 'Ring the temple bell', toSee: 'or pull a bell to see our date', ourDay: 'Our wedding day',
      groom: 'The groom', bride: 'The bride', left: 'Our wedding is in', days: 'days', day: 'day', hours: 'hours', minutes: 'minutes', seconds: 'seconds', today: 'Today is our wedding day', married: 'Thank you for your blessings',
      events: 'Join us for', venue: 'Where to come', map: 'Open in Google Maps', photos: 'The two of us', photo: 'Photo of the couple',
      rsvpTitle: 'Will you come?', rsvpText: 'Your answer helps our families prepare for you.',
      name: 'Your name', yes: 'Yes, I will come', no: 'Sorry, I cannot', guests: 'How many people?', send: 'Send my answer', sending: 'Sending…',
      needName: 'Please write your name.', needAnswer: 'Please choose yes or no.', needWish: 'Please write a short blessing.',
      thankYou: 'Thank you', thanksYes: 'We are so happy you are coming.', thanksNo: 'We will miss you.',
      sampleSent: 'This is a sample, so nothing was sent.', failed: 'It was not sent. Please check your internet and try again.', closed: 'This invitation is not taking answers right now.', busy: 'Too many tries. Please wait one minute and try again.',
      wishesTitle: 'Your blessings', wishesText: 'Write a few words for the couple. Everyone who opens this invitation can read them.', wish: 'Your blessing', sendWish: 'Send my blessing', wishThanks: 'A lamp is lit on the lake for you.', noWishes: 'Be the first to light a lamp for us.',
      end: 'We look forward to seeing you', musicOn: 'Play music', musicOff: 'Stop music', title: 'Wedding invitation',
    },
    te: {
      together: 'ఇరు కుటుంబాల ఆశీస్సులతో', weds: '&', scroll: 'పడవ కదలడానికి కిందికి జరపండి', wait: 'పడవ సిద్ధమవుతోంది…', close: 'మూసివేయి',
      come: 'తామర కొలనులో మాతో రండి', welcome: 'మా కుటుంబాల స్వాగతం', ring: 'గుడి గంట మోగించండి', toSee: 'మా పెళ్లి తేదీ చూడండి', ourDay: 'మా పెళ్లి రోజు',
      groom: 'వరుడు', bride: 'వధువు', left: 'మా పెళ్లికి ఇంకా', days: 'రోజులు', day: 'రోజు', hours: 'గంటలు', minutes: 'నిమిషాలు', seconds: 'సెకన్లు', today: 'ఈ రోజే మా పెళ్లి', married: 'మీ ఆశీస్సులకు ధన్యవాదాలు',
      events: 'మాతో కలవండి', venue: 'వేదిక', map: 'గూగుల్ మ్యాప్స్‌లో చూడండి', photos: 'మేమిద్దరం', photo: 'జంట ఫోటో',
      rsvpTitle: 'మీరు వస్తున్నారా?', rsvpText: 'మీ సమాధానం మా ఏర్పాట్లకు సహాయపడుతుంది.',
      name: 'మీ పేరు', yes: 'అవును, వస్తాను', no: 'క్షమించండి, రాలేను', guests: 'ఎంత మంది వస్తారు?', send: 'సమాధానం పంపండి', sending: 'పంపుతున్నాం…',
      needName: 'దయచేసి మీ పేరు రాయండి.', needAnswer: 'దయచేసి అవును లేదా కాదు ఎంచుకోండి.', needWish: 'దయచేసి మీ ఆశీస్సులు రాయండి.',
      thankYou: 'ధన్యవాదాలు', thanksYes: 'మీరు వస్తున్నందుకు మాకు చాలా సంతోషం.', thanksNo: 'మిమ్మల్ని మిస్ అవుతాము.',
      sampleSent: 'ఇది నమూనా మాత్రమే, ఏమీ పంపబడలేదు.', failed: 'పంపబడలేదు. ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.', closed: 'ఈ ఆహ్వానం ప్రస్తుతం సమాధానాలు తీసుకోవడం లేదు.', busy: 'చాలాసార్లు ప్రయత్నించారు. ఒక నిమిషం ఆగి మళ్లీ ప్రయత్నించండి.',
      wishesTitle: 'మీ ఆశీస్సులు', wishesText: 'జంట కోసం కొన్ని మాటలు రాయండి. ఈ ఆహ్వానం చూసే అందరూ వాటిని చదవగలరు.', wish: 'మీ ఆశీస్సులు', sendWish: 'ఆశీస్సులు పంపండి', wishThanks: 'మీ కోసం కొలనులో ఒక దీపం వెలిగింది.', noWishes: 'మొదటి దీపం మీరే వెలిగించండి.',
      end: 'మీ రాక కోసం ఎదురుచూస్తుంటాము', musicOn: 'సంగీతం వినండి', musicOff: 'సంగీతం ఆపండి', title: 'వివాహ ఆహ్వానం',
    },
  };

  let given = null;
  try { given = JSON.parse(window.frameElement.dataset.invite) } catch { /* opened directly: show the sample */ }
  const base = given || SAMPLE, lang = base.te && base.lang === 'te' ? 'te' : 'en', te = lang === 'te' ? base.te : null;
  /* the couple's details in the language now showing; anything not translated stays in English */
  const data = te ? { ...base, couple: { ...base.couple, ...te.couple }, ceremony: { ...base.ceremony, ...te.ceremony }, venue: { ...base.venue, ...te.venue }, events: base.events?.map((e, i) => ({ ...e, ...te.events?.[i] })) } : base;
  /* our own HD photographs, by name [address, the part to keep in view: across, down]; a client can give any picture address instead */
  const OWN = { stage: ['stage-900.webp', .5, 1], mehndi: ['mehndi-900.webp', .5, .42], muhurtham: ['muhurtham-900.webp', .36, .5], reception: ['reception-900.webp', .5, .45], mandapam: ['mandapam-900.webp', .5, .8] }, ORDER = ['stage', 'mehndi', 'muhurtham', 'reception'], KNOWN = [/haldi|pellik|mangala|nalugu/i, /mehn|mehe|sangeet/i, /muhur|wedding|vratam|kalyan/i, /recep|dinner/i];
  const own = (name, i) => { const n = KNOWN.findIndex(k => k.test(name)); return ORDER[n < 0 ? i % 4 : n] }; // a function without its own picture gets ours that suits its name
  const safeUrl = u => /^(https?:\/\/|\/(?!\/)|\.\.\/temple-3d\/photos\/)/.test(u || '') ? u : '';
  const photo = name => OWN[name] ? { src: PHOTOS + OWN[name][0], x: OWN[name][1], y: OWN[name][2] } : safeUrl(name) ? { src: name, x: .5, y: .3 } : null;

  /* where the boat stops after the wedding date */
  const c = data.couple || {}, a = data.assets || {}, stops = [], person = (who, picture) => { const p = photo(picture); if (p) p.y = .12; if (p || c[who + 'Parents']) stops.push({ kind: 'person', who, title: c[who], text: [c[who + 'Parents']], photo: p }) };
  person('groom', a.groomPhoto); person('bride', a.bridePhoto);
  if (Date.parse(data.ceremony?.timestamp || '')) stops.push({ kind: 'count' });
  (data.events || []).forEach((e, i) => stops.push({ kind: 'event', title: e.name, text: [e.date, e.time, e.note], photo: photo(e.photo) || photo(own(base.events[i].name, i)) }));
  if (data.venue?.name) stops.push({ kind: 'venue', title: data.venue.name, text: [data.venue.address], map: safeUrl(data.venue.mapUrl), photo: photo('mandapam') });
  const gallery = (a.gallery || []).map(photo).filter(Boolean).slice(0, 6); if (gallery.length) stops.push({ kind: 'photos', gallery });
  stops.push({ kind: 'wishes' }, { kind: 'end' });
  window.invite = { sample: !given, slug: base.slug, lang, data, stops, photo, safeUrl, wishes: given ? [] : SAMPLE.wishes, music: safeUrl(a.music), word: k => WORDS[lang][k] };
})();
