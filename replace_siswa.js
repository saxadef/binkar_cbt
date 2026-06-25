const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replace(/Siswa/g, 'User');
  content = content.replace(/siswa/g, 'user');
  content = content.replace(/SISWA/g, 'USER');
  content = content.replace(/NISN/g, 'Username');
  content = content.replace(/NIS/g, 'Username');
  fs.writeFileSync(filePath, content, 'utf8');
}

const files = [
  'src/pages/admin/SettingsPage.tsx',
  'src/pages/admin/ExamBuilderPage.tsx',
  'src/pages/admin/KoreksiUjianPage.tsx',
  'src/pages/admin/AnnouncementPage.tsx',
  'src/pages/admin/LogsPage.tsx',
  'src/pages/admin/NotificationPage.tsx',
  'src/pages/admin/TrashPage.tsx',
  'src/pages/admin/settings/LoginSettingsPanel.tsx',
  'src/pages/auth/UserLoginPage.tsx'
];

files.forEach(f => {
  const p = path.join(__dirname, f);
  if (fs.existsSync(p)) {
    replaceInFile(p);
  }
});

console.log('Replaced successfully');
