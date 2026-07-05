const fs = require('fs');
const path = require('path');

const templatesDir = path.join(__dirname, 'public', 'templates');
const dirs = fs.readdirSync(templatesDir).filter(f => fs.statSync(path.join(templatesDir, f)).isDirectory());

const previewTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Preview</title>
  <style>
    body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #000; }
    .wrap {
      width: 375px; 
      height: 812px;
      transform-origin: top left;
      position: absolute;
      top: 0;
      left: 0;
    }
    iframe { width: 100%; height: 100%; border: none; pointer-events: none; }
  </style>
</head>
<body>
  <div class="wrap" id="wrap">
    <iframe src="index.html" tabindex="-1"></iframe>
  </div>
  <script>
    function resize() {
      // Scale to fit the container width
      const scale = window.innerWidth / 375;
      document.getElementById('wrap').style.transform = 'scale(' + scale + ')';
    }
    window.addEventListener('resize', resize);
    resize();
  </script>
</body>
</html>`;

let count = 0;
for (const d of dirs) {
  const previewFile = path.join(templatesDir, d, 'preview.html');
  fs.writeFileSync(previewFile, previewTemplate);
  count++;
}
console.log('Successfully fixed preview.html for ' + count + ' templates.');
