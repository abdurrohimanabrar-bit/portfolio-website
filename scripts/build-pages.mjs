import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';

const root = resolve(import.meta.dirname, '..');
const source = resolve(root, 'worker');
const output = resolve(root, 'docs');
const read = name => readFile(resolve(source, name), 'utf8');

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

let html = await read('site.html');
html = html.replace('<head>', '<head><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800;900&family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">');
html = html.replace('content="#0b0e0d"', 'content="#080f1e"');
html = html.replaceAll('="/site.css"', '="./site.css"')
  .replaceAll('="/site.js"', '="./site.js"')
  .replaceAll('="/portrait-clear.png"', '="./portrait-clear.png"');
html = html.replace('<a href="/admin">Admin</a>', '');
html = html.replace('Have a project in mind? Send a message and let\'s talk about it.', 'Have a project in mind? Connect with me on GitHub.');
html = html.replace(/<form id="contact-form">[\s\S]*?<\/form>/, '<div class="pages-contact"><span>HAVE A PROJECT IN MIND?</span><p>Let\'s turn your idea into a memorable visual experience.</p><a class="button-primary" href="https://github.com/abdurrohimanabrar-bit" target="_blank" rel="noopener noreferrer">Connect on GitHub <span aria-hidden="true">↗</span></a></div>');

const css = (await Promise.all(['site.css', 'enhancements.css', 'blue-theme.css', 'hero-refine.css'].map(read))).join('\n') + '\n.pages-contact{padding:clamp(2rem,5vw,4rem);border:1px solid rgba(116,171,255,.3);border-radius:22px;background:linear-gradient(135deg,rgba(45,99,184,.2),rgba(10,22,49,.85));box-shadow:0 28px 80px rgba(0,0,0,.2)}.pages-contact>span{font-size:.75rem;letter-spacing:.2em;color:#86bcff}.pages-contact p{max-width:26rem;font-size:clamp(1.4rem,3vw,2.2rem);line-height:1.25;color:#edf3ff}.pages-contact .button-primary{display:inline-flex;margin-top:1rem}\n';
let js = (await Promise.all(['site.js', 'enhancements.js', 'tool-cards.js'].map(read))).join('\n');
js = js.replace('loadContent();', '/* GitHub Pages uses the public profile already in index.html. */');
js = js.replace(/byId\("contact-form"\)\.addEventListener\("submit",async e=>\{[\s\S]*?\n\}\);/, '');
js = js.replaceAll('"/logos/"', '"./logos/"').replaceAll("'/logos/'", "'./logos/'");
const version = value => createHash('sha256').update(value).digest('hex').slice(0, 10);
html = html.replace('./site.css"', `./site.css?v=${version(css)}"`)
  .replace('./site.js"', `./site.js?v=${version(js)}"`);

await writeFile(resolve(output, 'index.html'), html);
await writeFile(resolve(output, 'site.css'), css);
await writeFile(resolve(output, 'site.js'), js);
await writeFile(resolve(output, '.nojekyll'), '');
await cp(resolve(source, 'portrait-clear.png'), resolve(output, 'portrait-clear.png'));
await cp(resolve(source, 'logos'), resolve(output, 'logos'), { recursive: true });
console.log('Built GitHub Pages preview in docs/');
