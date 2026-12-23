/* The words of the sample. A real client: the website hands over src/data/clients/<slug>/invite.json instead (see ../kit/kit.js). */
window.SAMPLE = {
  couple: { bride: 'Malavika', brideParents: 'Daughter of Sri Raghavan Nair & Smt. Geetha', groom: 'Aravind', groomParents: 'Son of Sri Mohan Menon & Smt. Sreedevi' },
  ceremony: { date: '11 April', day: 'Sunday', time: '10 in the morning', timestamp: '2027-04-11T10:00:00+05:30' },
  events: [
    { name: 'Mehndi', date: 'Friday, 9 April', time: '4 in the evening' },
    { name: 'Kathakali Night', date: 'Saturday, 10 April', time: '7 in the evening' },
    { name: 'Wedding', date: 'Sunday, 11 April', time: '10 in the morning', featured: true },
    { name: 'Sadya Lunch', date: 'Sunday, 11 April', time: '12 noon' },
  ],
  venue: { name: 'The Lake House', address: 'Punnamada, Alappuzha', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Punnamada+Lake+Alappuzha' },
  assets: { music: '/template-assets/wedding-aanya-arjun/wedding-harp.mp3', gallery: [1, 2, 3, 4, 5].map(n => `/templates/kerala-backwaters/art/p${n}.webp`) },
  features: { rsvp: true },
};
