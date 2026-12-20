import Link from '@/lib/Link';
import { articlePath, blogPosts, displayDate, type BlogPost } from '@/content/blog';

export function NewBlogList() {
  return <div className="mb-20">
    <h2 className="text-3xl mb-4 text-[#444] dark:text-white">Fabrication review guides</h2>
    <p className="mb-8 text-gray-600 dark:text-gray-300">Focused checks for PCB designers preparing a manufacturing or assembly release. <a className="underline" href="/rss.xml">Subscribe by RSS</a>.</p>
    <div className="grid md:grid-cols-2 gap-8">{blogPosts.map(post => <article key={post.slug} className="border border-gray-200 dark:border-gray-700 rounded-xl p-6">
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Published <time dateTime={post.published}>{displayDate(post.published)}</time></p>
      <h3 className="text-2xl text-[#444] dark:text-white mb-3"><Link className="hover:underline" href={articlePath(post.slug)}>{post.title}</Link></h3>
      <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{post.description}</p>
    </article>)}</div>
  </div>;
}

export function RolloutArticle({ post }: { post: BlogPost }) {
  const schema = { '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.description, mainEntityOfPage: `https://buildpcbs.com${articlePath(post.slug)}`, datePublished: post.published, dateModified: post.published, author: { '@type': 'Organization', name: post.author, url: 'https://buildpcbs.com/' }, publisher: { '@type': 'Organization', name: 'BuildPCBs', url: 'https://buildpcbs.com/', logo: { '@type': 'ImageObject', url: 'https://buildpcbs.com/logo.png' } }, image: `https://buildpcbs.com/blog-diagrams/${post.slug}.svg` };
  return <article className="bg-white dark:bg-black text-[#444] dark:text-gray-200 px-5 py-16 md:pt-32">
    <div className="max-w-3xl mx-auto">
      <Link href="/blog/" className="text-[#0038df] dark:text-blue-300 underline">Back to the blog</Link>
      <header className="mt-8 mb-10"><p className="text-sm mb-4">Fabrication review · By {post.author}</p>
        <h1 className="text-4xl md:text-5xl leading-tight tracking-tight mb-6">{post.title}</h1>
        <p className="text-xl leading-relaxed mb-6">{post.description}</p>
        <p className="text-sm">Published <time dateTime={post.published}>{displayDate(post.published)}</time></p>
        <p className="text-sm mt-2">Editorial date: <time dateTime={post.editorialDate}>{displayDate(post.editorialDate)}</time> · Collection ordering; first published on the date above.</p>
      </header>
      <figure className="mb-10"><img src={`/blog-diagrams/${post.slug}.svg`} alt={post.diagram.join(' → ')} width="1200" height="430" className="w-full rounded-xl"/><figcaption className="mt-2 text-sm text-gray-600 dark:text-gray-400">Conceptual review sequence, not a dimensioned engineering drawing.</figcaption></figure>
      <nav aria-label="In this guide" className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl mb-10"><p className="font-medium mb-2">In this guide</p><ul className="list-disc pl-5 space-y-2">{post.sections.map((s,i) => <li key={s.heading}><a className="underline" href={`#section-${i+1}`}>{s.heading}</a></li>)}</ul></nav>
      {post.sections.map((section,i) => <section key={section.heading} aria-labelledby={`section-${i+1}`} className="mb-10"><h2 id={`section-${i+1}`} className="text-2xl md:text-3xl mb-5 scroll-mt-32">{section.heading}</h2>{section.paragraphs.map(p => <p key={p} className="text-lg leading-relaxed mb-5">{p}</p>)}</section>)}
      <section className="border border-blue-200 dark:border-blue-900 rounded-xl p-6 mb-10"><h2 className="text-2xl mb-4">Before releasing the files</h2><ul className="list-disc pl-5 space-y-3">{post.checklist.map(t => <li key={t}>{t}</li>)}</ul></section>
      <section className="mb-10"><h2 className="text-2xl mb-4">Technical references</h2><ul className="list-disc pl-5 space-y-3">{post.sources.map(([title,url]) => <li key={url}><a href={url} className="underline">{title}</a></li>)}</ul><p className="mt-4 text-sm">Reviewed 20 December 2026. Confirm the requirements of the tool version, fabricator and assembler used for your release.</p></section>
      <nav aria-label="Continue reading" className="border-t pt-6"><p>For the whole workflow, read <Link className="underline" href="/blog/how-to-design-a-pcb/">How to Design a PCB</Link>. Choose another focused check in the <Link className="underline" href="/blog/">blog</Link>.</p></nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}/>
    </div>
  </article>;
}
