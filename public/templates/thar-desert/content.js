/* The words of the sample. A real client: the website hands over src/data/clients/<slug>/invite.json instead (see ../kit/kit.js). */
window.SAMPLE = {
  couple: { bride: 'Padmini', brideParents: 'Daughter of Sri Mahendra Rathore & Smt. Lata', groom: 'Veer', groomParents: 'Son of Sri Kishan Shekhawat & Smt. Usha' },
  ceremony: { date: '6 February', day: 'Saturday', time: '8 in the evening', timestamp: '2027-02-06T20:00:00+05:30' },
  events: [
    { name: 'Mehndi', date: 'Thursday, 4 February', time: '7 in the evening' },
    { name: 'Sangeet', date: 'Friday, 5 February', time: '8 in the evening' },
    { name: 'Wedding', date: 'Saturday, 6 February', time: '8 in the evening', featured: true },
    { name: 'Reception', date: 'Sunday, 7 February', time: '8 in the evening' },
  ],
  venue: { name: 'The Desert Fort', address: 'Sam Road, Jaisalmer', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Sam+Sand+Dunes+Jaisalmer' },
  assets: { music: '/template-assets/wedding-aanya-arjun/wedding-harp.mp3', gallery: [1, 3, 2, 6, 5, 4].map(n => `/templates/thar-desert/art/p${n}.webp`) },
  features: { rsvp: true },
};
