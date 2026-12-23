/* The words of the sample. A real client: the website hands over src/data/clients/<slug>/invite.json instead (see ../kit/kit.js). */
window.SAMPLE = {
  couple: { bride: 'Kiara', brideParents: 'Daughter of Smt. Anita & Sri Rajeev Kapoor', groom: 'Rohan', groomParents: 'Son of Smt. Meera & Sri Vikram Malhotra' },
  ceremony: { date: '13 February', day: 'Saturday', time: '7 in the evening', timestamp: '2027-02-13T19:00:00+05:30' },
  events: [
    { name: 'Mehndi', date: 'Thursday, 11 February', time: '6 in the evening' },
    { name: 'Sangeet', date: 'Friday, 12 February', time: '7 in the evening' },
    { name: 'Wedding', date: 'Saturday, 13 February', time: '7 in the evening', featured: true },
    { name: 'Reception', date: 'Sunday, 14 February', time: '8 in the evening' },
  ],
  venue: { name: 'The Grand Palace', address: 'Nazarbad, Mysuru', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Mysore+Palace' },
  assets: { music: '/template-assets/wedding-aanya-arjun/wedding-harp.mp3', gallery: [1, 2, 3, 4, 5].map(n => `/templates/palace-of-lights/art/p${n}.webp`) },
  features: { rsvp: true },
};
