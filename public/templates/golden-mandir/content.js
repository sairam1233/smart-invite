/* The words of the sample. A real client: the website hands over src/data/clients/<slug>/invite.json instead (see ../kit/kit.js). */
window.SAMPLE = {
  couple: { bride: 'Meera', brideParents: 'Daughter of Sri Mahesh Joshi & Smt. Lata', groom: 'Raghav', groomParents: 'Son of Sri Dinesh Trivedi & Smt. Usha' },
  ceremony: { date: '21 February', day: 'Sunday', time: '9:30 in the morning', timestamp: '2027-02-21T09:30:00+05:30' },
  events: [
    { name: 'Mehndi', date: 'Friday, 19 February', time: '4 in the evening' },
    { name: 'Haldi', date: 'Saturday, 20 February', time: '10 in the morning' },
    { name: 'Wedding', date: 'Sunday, 21 February', time: '9:30 in the morning', featured: true },
    { name: 'Reception', date: 'Sunday, 21 February', time: '7 in the evening' },
  ],
  venue: { name: 'Mandir Gardens', address: 'Ayodhya, Uttar Pradesh', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ayodhya+Uttar+Pradesh' },
  assets: { music: '/template-assets/wedding-aanya-arjun/wedding-harp.mp3', gallery: [1, 2, 3, 4, 5].map(n => `/templates/golden-mandir/art/p${n}.webp`) },
  features: { rsvp: true },
};
