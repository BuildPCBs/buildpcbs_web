import { blogMeta } from '@/content/blog';
// Client navigation uses the same metadata as the static HTML generator.
export function applyBlogHead(path: string) {
  const blog = blogMeta(path);
  const meta = blog ?? { title: 'BuildPCBs | The AI + Web3 Hardware Network', description: 'Think it. Chat it. Build it. Sell it. The first decentralized manufacturing network where AI turns text into physical products.', url: 'https://buildpcbs.com', image: 'https://buildpcbs.com/og-image.png?v=2', type: 'website' };
  document.title = meta.title;
  const values: Record<string,string> = { 'name:description': meta.description, 'property:og:title': meta.title, 'property:og:description': blog ? meta.description : 'A full AI + Web3 hardware creation network. Describe a device in plain text, and the system generates the PCB, schematic, BOM, and manufacturing instructions.', 'property:og:url': meta.url, 'property:og:type': meta.type, 'property:og:image': meta.image, 'name:twitter:title': meta.title, 'name:twitter:description': meta.description, 'name:twitter:image': blog ? meta.image : 'https://buildpcbs.com/og-image.png?v=3' };
  for (const [key,value] of Object.entries(values)) {
    const separator = key.indexOf(':');
    const attribute = key.slice(0, separator);
    const name = key.slice(separator + 1);
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
    if (!element) { element = document.createElement('meta'); element.setAttribute(attribute,name); document.head.append(element); }
    element.content = value;
  }
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
  canonical.href = meta.url;
}
