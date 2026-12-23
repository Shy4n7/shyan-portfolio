// node tools/make_pages.js : gives every project its own page, like tinygpt/index.html, so a shared link shows that project's name and picture.
// Each one is index.html with a different head. Run it after every change to index.html. test/check.js fails if they are out of date.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), SITE = 'https://shy4n7.github.io/shyan-portfolio/';
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const str = "'((?:[^'\\\\]|\\\\.)*)'", un = t => t.replace(/\\(.)/g, '$1');
const projects = [...html.matchAll(new RegExp(`\\{k:'([\\w-]+)', n:${str}, one:${str}[\\s\\S]*?lede:${str}`, 'g'))].map(m => ({ k: m[1], n: un(m[2]), one: un(m[3]), lede: un(m[4]) }));
function page(p) {
  let s = html; const put = (re, to) => { if (!re.test(s)) throw Error('not found: ' + re); s = s.replace(re, () => to) };
  const url = SITE + p.k + '/', pic = `${SITE}share/${p.k}.jpg`, title = esc(`${p.n}, Shyan Paul`), text = esc(p.lede);
  put(/<!DOCTYPE html>/, '<!DOCTYPE html>\n<!-- made from ../index.html by tools/make_pages.js, change that file instead -->');
  put(/<base href="\.\/">/, '<base href="../">');
  put(/<title>.*?<\/title>/, `<title>${title}</title>`);
  put(/(<meta name="description" content=)".*?">/, `<meta name="description" content="${text}">`);
  put(/<link rel="canonical".*?>/, `<link rel="canonical" href="${url}">`);
  put(/<meta property="og:title".*?>/, `<meta property="og:title" content="${title}">`);
  put(/<meta property="og:description".*?>/, `<meta property="og:description" content="${esc(p.one)}">`);
  put(/<meta property="og:url".*?>/, `<meta property="og:url" content="${url}">`);
  put(/<meta property="og:image" .*?>/, `<meta property="og:image" content="${pic}">`);
  put(/<meta property="og:image:alt".*?>/, `<meta property="og:image:alt" content="${esc(p.n)}, with its picture in a circle">`);
  put(/<script type="application\/ld\+json">.*?<\/script>/, `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.n, description: p.lede, url, image: pic, author: { '@type': 'Person', name: 'Shyan Paul', url: SITE } })}</script>`);
  return s;
}
const files = () => [...projects.map(p => [`${p.k}/index.html`, page(p)]), ['sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...projects.map(p => p.k + '/')].map(u => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`]];
module.exports = { projects, files };
if (require.main === module) { for (const [f, s] of files()) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), s) } console.log(`made ${projects.length} pages`) }
