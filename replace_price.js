const fs = require('fs');

const files = [
  'src/components/seo/SeoPage.tsx',
  'src/app/animated-wedding-invitation/page.tsx',
  'src/app/birthday-invitation/page.tsx',
  'src/app/digital-wedding-invitation/page.tsx',
  'src/components/portfolio/PortfolioClient.tsx',
  'src/app/admin/new/page.tsx',
  'src/app/layout.tsx',
  'src/app/page.tsx',
  'src/app/whatsapp-wedding-card/page.tsx'
];

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  // Replace ₹699 with ₹999
  content = content.replace(/₹699/g, '₹999');
  // Replace price: "699" with price: "999"
  content = content.replace(/price: "699"/g, 'price: "999"');
  // Replace value: "699" with value: "999"
  content = content.replace(/value: "699"/g, 'value: "999"');
  // Replace Basic: "699" with Basic: "999"
  content = content.replace(/Basic: "699"/g, 'Basic: "999"');
  // Replace priceRange: "₹699 - ₹2999" with "₹999 - ₹2999"
  content = content.replace(/priceRange: "₹699 - ₹2999"/g, 'priceRange: "₹999 - ₹2999"');
  
  fs.writeFileSync(file, content);
}
console.log('Price replaced successfully.');
