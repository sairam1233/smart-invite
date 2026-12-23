/* The words of the sample. A real client: the website hands over src/data/clients/<slug>/invite.json instead (see ../kit/kit.js). */
window.SAMPLE = {
  couple: { bride: 'Gauri', brideParents: 'Daughter of Sri Rajesh Mishra & Smt. Sunita', groom: 'Shivam', groomParents: 'Son of Sri Anil Pandey & Smt. Kavita' },
  ceremony: { date: '14 March', day: 'Sunday', time: '7 in the evening', timestamp: '2027-03-14T19:00:00+05:30' },
  events: [
    { name: 'Haldi', date: 'Friday, 12 March', time: '10 in the morning' },
    { name: 'Mehndi', date: 'Friday, 12 March', time: '5 in the evening' },
    { name: 'Sangeet', date: 'Saturday, 13 March', time: '7 in the evening' },
    { name: 'Wedding', date: 'Sunday, 14 March', time: '7 in the evening', featured: true },
  ],
  venue: { name: 'Riverside Haveli', address: 'Assi Ghat, Varanasi', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Assi+Ghat+Varanasi' },
  assets: { music: '/template-assets/wedding-aanya-arjun/wedding-harp.mp3', gallery: [1, 2, 3, 4, 5, 6, 7].map(n => `/templates/ganga-ghat/art/p${n}.webp`) },
  features: { rsvp: true },
};
