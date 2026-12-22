import dailyPosts from './blog-daily.json';
import initialRollout from './blog-rollout.json';
// Keep the finite initial batch stable. Add later daily posts in a separate module.
export const blogPosts = [...dailyPosts, ...initialRollout];
export type BlogPost = (typeof blogPosts)[number];
export const articlePath = (slug: string) => `/blog/${slug}/`;
export const displayDate = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const articleForPath = (path: string) => blogPosts.find(p => articlePath(p.slug).replace(/\/$/, '') === path.replace(/\/$/, ''));
export function blogMeta(path: string) {
  const post = articleForPath(path);
  if (post) return { title: post.metaTitle, description: post.description, url: `https://buildpcbs.com${articlePath(post.slug)}`, image: `https://buildpcbs.com/blog-diagrams/${post.slug}.svg`, type: 'article' };
  if (path.replace(/\/$/, '') === '/blog') return { title: 'PCB fabrication review guides | BuildPCBs Blog', description: 'Practical PCB guides on assembly files, footprints, mechanical fit and fabrication reviews. Read the design roadmap and focused release checks.', url: 'https://buildpcbs.com/blog/', image: 'https://buildpcbs.com/og-image.png', type: 'website' };
  if (path.replace(/\/$/, '') === '/blog/how-to-design-a-pcb') return { title: 'How to Design a PCB | BuildPCBs.com Blog', description: 'A highly structured, step-by-step roadmap to designing Printed Circuit Boards. From raw schematics to production-ready manufacturing files.', url: 'https://buildpcbs.com/blog/how-to-design-a-pcb/', image: 'https://buildpcbs.com/og-image.png', type: 'article' };
}
