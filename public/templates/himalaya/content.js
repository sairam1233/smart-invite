/* The words of the sample. A real client: the website hands over src/data/clients/<slug>/invite.json instead (see ../kit/kit.js). */
window.SAMPLE = {
  couple: { bride: 'Ishani', brideParents: 'Daughter of Smt. Kavita & Sri Mohan Thakur', groom: 'Vihaan', groomParents: 'Son of Smt. Rekha & Sri Anil Negi' },
  ceremony: { date: '18 April', day: 'Sunday', time: '11 in the morning', timestamp: '2027-04-18T11:00:00+05:30' },
  events: [
    { name: 'Haldi', date: 'Friday, 16 April', time: '10 in the morning' },
    { name: 'Sangeet', date: 'Saturday, 17 April', time: '7 in the evening' },
    { name: 'Wedding', date: 'Sunday, 18 April', time: '11 in the morning', featured: true },
    { name: 'Dinner', date: 'Sunday, 18 April', time: '7 in the evening' },
  ],
  venue: { name: 'The Pine House', address: 'Old Manali, Himachal', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Old+Manali' },
  assets: { music: '/template-assets/wedding-aanya-arjun/wedding-harp.mp3', gallery: [1, 2, 3, 4, 5].map(n => `/templates/himalaya/art/p${n}.webp`) },
  features: { rsvp: true },
};
