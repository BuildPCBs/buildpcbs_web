import { renderToString } from 'react-dom/server';
import { ThemeProvider } from '@/components/ThemeProvider';
import { WaitlistProvider } from '@/context/WaitlistContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BlogPage from '@/app/blog/page';
import HowToDesignPage from '@/app/blog/how-to-design-a-pcb/page';
import { RolloutArticle } from '@/components/BlogRollout';
import { articleForPath } from '@/content/blog';

export { blogPosts, blogMeta, articlePath } from '@/content/blog';
export function render(path: string) {
  const post = articleForPath(path);
  const page = post ? <RolloutArticle post={post}/> : path === '/blog/' ? <BlogPage/> : <HowToDesignPage/>;
  return renderToString(<ThemeProvider><WaitlistProvider><Navbar/><main className="pt-32 md:pt-0">{page}</main><Footer/></WaitlistProvider></ThemeProvider>);
}
