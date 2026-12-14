// Run with Node after editing the English page or its data-ar translations.
// Serving the initial Arabic HTML makes the Arabic social link render correctly even without JS.
const fs = require('node:fs');
const path = require('node:path');
const dest = path.join(__dirname, '..');
const home = path.join(dest, 'index.html');
let source = fs.readFileSync(home, 'utf8');

// Pass your own public base URL to move social cards to that host.
if (process.argv[2]) {
  const base = new URL(process.argv[2]);
  if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash) {
    throw new Error('Supply the HTTPS address of the landing page without query parameters.');
  }
  if (!base.pathname.endsWith('/')) base.pathname += '/';
  const cover = new URL('assets/cover.jpg', base).href;
  source = source.replace(/(<meta property="og:image" content=")[^"]+/, (_, prefix) => prefix + cover);
  fs.writeFileSync(home, source);
}
const output = source
  .replace(/(href|src)="[.]\//g, '$1="../')
  .replace('<html lang="en" dir="ltr">','<html lang="ar" dir="rtl">')
  .replace(/<title>.*?<\/title>/, '<title>ماثمو أكاديمي | رياضيات الشهادة السودانية و IGCSE و O Level</title>')
  .replace(/name="description" content="[^"]*"/, 'name="description" content="احجز أول حصة رياضيات مجاناً مع الأستاذ منذر عمر. عندك ٤ ساعات أونلاين كل أسبوع، تسجيلات، أوراق عمل وامتحانات سابقة."')
  .replace('content="en_GB"', 'content="ar_AR"')
  .replace(/og:title" content="[^"]*"/, 'og:title" content="ماثمو أكاديمي | أول حصة رياضيات مجاناً"')
  .replace(/og:description" content="[^"]*"/, 'og:description" content="استعد لامتحانات الشهادة السودانية أو الـ IGCSE والـ O Level مع الأستاذ منذر عمر. شوف رسوم الكورس واحجز عبر واتساب."')
  .replace('assets/cover.jpg','assets/cover-ar.jpg')
  .replace(/og:image:alt" content="[^"]*"/, 'og:image:alt" content="ماثمو أكاديمي، حصص رياضيات مع الأستاذ منذر عمر"')
  .replace('poppins-b.woff', 'arabic-Bold.woff')
  .replace('dm-r.woff', 'arabic-Regular.woff')
  .replace('alt="Mr. Monzer Omer"', 'alt="الأستاذ منذر عمر"')
  .replace('lang="ar" data-ar="English"', 'lang="en" data-ar="English"')
  .replace(/aria-label="([^"]+)" data-label-ar="([^"]+)"/g, 'aria-label="$2" data-label-en="$1"')
  .replace(/data-ar="([^"]*)"([^>]*)>([^<]*)</g, (_, arabic, attributes, english) =>
    'data-en="' + english.replaceAll('"','&quot;') + '"' + attributes + '>' + arabic + '<');
if ((output.match(/data-en="/g) || []).length !== (source.match(/data-ar="/g) || []).length || output.includes('data-label-ar=')) {
  throw new Error('A translation escaped the template. Check the HTML.');
}
fs.mkdirSync(path.join(dest, 'ar'), {recursive:true});
fs.writeFileSync(path.join(dest,'ar','index.html'), output);
