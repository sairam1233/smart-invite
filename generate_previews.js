const fs = require('fs');
const path = require('path');

const templatesDir = path.join(__dirname, 'public', 'templates');
const dirs = fs.readdirSync(templatesDir).filter(f => fs.statSync(path.join(templatesDir, f)).isDirectory());

const previewStyle = `
  <style>
    /* PREVIEW MODE OVERRIDES */
    body, html {
      margin: 0; padding: 0;
      width: 100%; height: 100%;
      overflow: hidden !important;
      background: transparent !important;
    }
    body > *:not(#cover) {
      display: none !important;
    }
    #cover {
      display: flex !important;
      height: 100vh !important;
      min-height: 100vh !important;
      position: absolute !important;
      top: 0 !important;
      left: 0 !important;
      width: 100% !important;
      overflow: hidden !important;
      transform-origin: center center !important;
    }
    /* Scale down large typography for 3:4 smaller boxes */
    html {
      font-size: 14px;
    }
    /* Adjust specific elements if needed */
    .open-btn, .scroll-indicator {
      display: none !important;
    }
  </style>
`;

let count = 0;
for (const d of dirs) {
  const indexFile = path.join(templatesDir, d, 'index.html');
  const previewFile = path.join(templatesDir, d, 'preview.html');
  
  if (fs.existsSync(indexFile)) {
    let content = fs.readFileSync(indexFile, 'utf8');
    content = content.replace('</head>', previewStyle + '</head>');
    content = content.replace(/<button[^>]*id=["']openBtn["'][^>]*>.*?<\/button>/gi, '');
    
    fs.writeFileSync(previewFile, content);
    count++;
  }
}
console.log('Successfully generated preview.html for ' + count + ' templates.');
