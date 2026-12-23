/* The words of the invitation.
   A real client: the website hands over src/data/clients/<slug>/invite.json.
   Opened from the gallery: the sample below. Anything missing in the data is simply not shown. */
(() => {
  const SAMPLE = {
    couple: { bride: 'Aditi', brideParents: 'Daughter of Sri Rajesh Mehra & Smt. Sunita', groom: 'Kabir', groomParents: 'Son of Sri Anil Malhotra & Smt. Kavita' },
    ceremony: { date: '14 February', day: 'Sunday', timestamp: '2027-02-14T10:00:00+05:30' },
    events: [
      { name: 'Haldi', date: 'Friday, 12 February', time: '10 in the morning' },
      { name: 'Sangeet', date: 'Saturday, 13 February', time: '8 in the evening' },
      { name: 'Wedding', date: 'Sunday, 14 February', time: '10 in the morning', featured: true },
    ],
    venue: { name: 'The Pink Haveli', address: 'Udaipur, Rajasthan', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Udaipur+Rajasthan' },
    assets: { music: '/template-assets/wedding-aanya-arjun/wedding-harp.mp3' },
    features: { rsvp: true },
  };
  let data = SAMPLE;
  try { const d = window.frameElement && window.frameElement.dataset.invite; if (d) data = JSON.parse(d); } catch { /* opened directly */ }
  const { couple, ceremony = {}, venue, assets = {}, features = {} } = data, day = [ceremony.day, ceremony.date].filter(Boolean).join(', ');

  // which real item stands beside the card
  const kind = e => e.featured || /wedding|vivah|muhurt|pheras?|kalyan/i.test(e.name) ? 'wedding' : /sangeet|cocktail|reception|dance|music|dj|baraat/i.test(e.name) ? 'music' : 'haldi';
  const events = data.events && data.events.length ? data.events : [{ name: 'Wedding', date: day, time: ceremony.time, featured: true }];
  let side = 0;
  const cards = events.map(e => { const k = kind(e); return { kind: k, right: k !== 'wedding' && side++ % 2 === 1, title: e.name, lines: [...String(e.date || '').split(', '), e.time, e.note] }; });

  // "Daughter of Sri … & Smt. …" becomes two lines
  const people = [[couple.bride, couple.brideParents, 'Daughter of'], [couple.groom, couple.groomParents, 'Son of']].filter(p => p[1]).map(([name, parents, of]) => {
    const m = /^(.*?\b(?:daughter|son) of)\s+(.*)$/i.exec(parents); return { name, of: m ? m[1] : of, parents: m ? m[2] : parents };
  });
  if (people.length) cards.unshift({ people });

  const wedding = Date.parse(ceremony.timestamp);
  window.INVITE = {
    slug: data === SAMPLE ? '' : data.slug, bride: couple.bride, groom: couple.groom, cards, when: day,
    count: features.countdown !== false && wedding > Date.now() ? wedding : 0,
    venue: venue && venue.name ? { name: venue.name, address: venue.address, map: /^https:\/\//.test(venue.mapUrl) ? venue.mapUrl : '' } : null,
    rsvp: !!features.rsvp, music: features.music !== false && assets.music,
  };
  if (data !== SAMPLE) document.title = `${couple.bride} weds ${couple.groom}`;

  // the same words as plain text for screen readers
  document.querySelector('#read').textContent = [`${couple.bride} weds ${couple.groom}.`, ...people.map(p => `${p.name}, ${p.of} ${p.parents}.`), ...events.map(e => `${e.name}: ${[e.date, e.time, e.note].filter(Boolean).join(', ')}.`), venue && venue.name ? `Venue: ${venue.name}, ${venue.address || ''}.` : ''].join(' ');
})();
