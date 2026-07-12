const fs = require('fs');
['src/app/admin/new/page.tsx', 'src/app/admin/edit/[slug]/EditInviteClient.tsx'].forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/style=\{INPUT_STYLE\}/g, 'className="os-input"');
  content = content.replace(/style=\{\{\s*\.\.\.INPUT_STYLE\s*,\s*flex:\s*"([^"]+)"\s*\}\}/g, 'className="os-input" style={{ flex: "$1" }}');
  content = content.replace(/onFocus=\{\(e\) => e\.target\.style\.boxShadow = "[^"]+"\}/g, '');
  content = content.replace(/onBlur=\{\(e\) => e\.target\.style\.boxShadow = "[^"]+"\}/g, '');
  content = content.replace(/const INPUT_STYLE = \{[\s\S]*?\};\n\n/g, '');
  fs.writeFileSync(file, content);
});
console.log("Refactoring complete");
