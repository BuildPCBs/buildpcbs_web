import { build } from 'vite';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
await build({ build: { ssr: 'src/entry-blog-server.tsx', outDir: '.blog-server', emptyOutDir: true } });
const { render, blogPosts, blogMeta, articlePath } = await import(pathToFileURL(`${process.cwd()}/.blog-server/entry-blog-server.js`));
const template = await readFile('dist/index.html','utf8');
const escape = s => String(s).replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const paths = ['/blog/', '/blog/how-to-design-a-pcb/', ...blogPosts.map(p => articlePath(p.slug))];
for (const path of paths) {
  const m = blogMeta(path);
  let html = template.replace(/<title>[\s\S]*?<\/title>/,`<title>${escape(m.title)}</title>`)
    .replace(/<meta (?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g,'')
    .replace(/<link rel="canonical"[^>]*>/g,'')
    .replace('</head>',`<meta name="description" content="${escape(m.description)}"/><link rel="canonical" href="${m.url}"/>${[['og:title',m.title],['og:description',m.description],['og:url',m.url],['og:type',m.type],['og:image',m.image]].map(([key,value])=>`<meta property="${key}" content="${escape(value)}"/>`).join('')}<meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${escape(m.title)}"/><meta name="twitter:description" content="${escape(m.description)}"/><meta name="twitter:image" content="${m.image}"/></head>`)
    .replace('<div id="root"></div>',`<div id="root">${render(path)}</div>`);
  await mkdir(`dist${path}`,{recursive:true});
  await writeFile(`dist${path}index.html`,html);
}
const tutorial = {slug:'how-to-design-a-pcb',title:'How to Design a PCB',description:'A structured roadmap from schematic to manufacturing files.',published:'2025-10-15'};
const items = [...blogPosts,tutorial].map(p => `<item><title>${escape(p.title)}</title><link>https://buildpcbs.com${articlePath(p.slug)}</link><guid isPermaLink="true">https://buildpcbs.com${articlePath(p.slug)}</guid><pubDate>${new Date(`${p.published}T00:00:00Z`).toUTCString()}</pubDate><description>${escape(p.description)}</description></item>`).join('');
await writeFile('dist/rss.xml',`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>BuildPCBs Blog</title><link>https://buildpcbs.com/blog/</link><description>Practical PCB design and fabrication review guides.</description><language>en</language>${items}</channel></rss>`);
let sitemap = await readFile('public/sitemap.xml','utf8');
sitemap = sitemap.replace('https://buildpcbs.com/blog</loc>','https://buildpcbs.com/blog/</loc>').replace('</urlset>',paths.filter(p=>p!='/blog/').map(p=>`  <url><loc>https://buildpcbs.com${p}</loc></url>`).join('\n')+'\n</urlset>');
await writeFile('dist/sitemap.xml',sitemap);
await rm('.blog-server',{recursive:true,force:true});
console.log(`Prerendered ${paths.length} native blog pages; RSS ${blogPosts.length+1} items.`);
