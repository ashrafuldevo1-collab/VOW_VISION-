// Generates src/lib/media-generated.json from .imgsearch/*.json
const fs = require('fs');
const path = require('path');

const dir = '/home/z/my-project/.imgsearch';
const out = '/home/z/my-project/src/lib/media-generated.json';

const media = {};
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.json')) continue;
  const key = f.replace(/\.json$/, '');
  try {
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const start = raw.indexOf('{');
    if (start === -1) continue;
    const j = JSON.parse(raw.slice(start));
    if (j.success && Array.isArray(j.results)) {
      const urls = j.results.map((r) => r.original_url).filter(Boolean).slice(0, 6);
      if (urls.length) media[key] = urls;
    }
  } catch (e) {
    console.error('skip', key, e.message);
  }
}

fs.writeFileSync(out, JSON.stringify(media, null, 2));
console.log('keys:', Object.keys(media).length);
console.log('total urls:', Object.values(media).reduce((a, v) => a + v.length, 0));
