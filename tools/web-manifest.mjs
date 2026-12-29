// يكتب www/web.json: قائمة ملفات الواجهة وبصمة كل ملف، علشان التطبيق ينزّل الجديد منها فقط.
// v = وقت آخر commit، native = بصمة الجزء الأصلي (أندرويد): الواجهة الجديدة تنزل فقط على نفس الجزء الأصلي.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
const files = {};
for (const p of git('ls-files', '-z', 'www').split('\0')) {
  if (!p || p === 'www/web.json' || p.split('/').some((s) => s.startsWith('.'))) continue;
  files[p.slice(4)] = createHash('sha256').update(readFileSync(p)).digest('hex');
}
const native = createHash('sha256')
  .update(git('rev-parse', 'HEAD:android', 'HEAD:capacitor.config.json', 'HEAD:package-lock.json'))
  .digest('hex').slice(0, 16);
const v = Number(git('log', '-1', '--format=%ct'));
writeFileSync('www/web.json', JSON.stringify({ v, native, files }));
console.log(`web.json: v=${v} native=${native} files=${Object.keys(files).length}`);
