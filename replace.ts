import fs from 'fs';
import path from 'path';

function walk(dir: string): string[] {
  let results: string[] = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = dir + '/' + file;
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if(file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.gs')) results.push(file);
    }
  });
  return results;
}

const files = [...walk('src'), ...walk('appscript'), 'server.ts'];
files.forEach(f => {
  let c = fs.readFileSync(f, 'utf8');
  let oc = c;
  c = c.replace(/\bsiswa\b/g, 'user');
  c = c.replace(/\bSiswa\b/g, 'User');
  c = c.replace(/\bstudent\b/g, 'user');
  c = c.replace(/\bStudent\b/g, 'User');
  c = c.replace(/kesiswaan/gi, 'user');
  if(c !== oc) {
    fs.writeFileSync(f, c);
    console.log('Updated ' + f);
  }
});
