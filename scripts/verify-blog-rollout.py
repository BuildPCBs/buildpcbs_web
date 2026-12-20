"""Verify real visible static bodies, metadata, dates and crawl surfaces; optional --live."""
import json,re,sys,urllib.request,urllib.error,urllib.parse,subprocess,hashlib
from pathlib import Path
from html.parser import HTMLParser
from xml.etree import ElementTree as ET
from itertools import combinations
ROOT=Path(__file__).resolve().parents[1]
posts=json.loads((ROOT/'src/content/blog-rollout.json').read_text())
live='--live' in sys.argv
class Page(HTMLParser):
 def __init__(self,body):
  super().__init__();self.hidden=0;self.text=[];self.meta={};self.h1=0;self.links=[];self.images=[];self.canonical=[];self.schema=[];self.inschema=False;self.feed(body)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag in ('script','style'):
   self.hidden+=1
   if tag=='script' and a.get('type')=='application/ld+json': self.inschema=True
  if tag=='h1':self.h1+=1
  if tag=='meta': self.meta[a.get('name',a.get('property',''))]=a.get('content')
  if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
  if tag=='a': self.links.append(a.get('href',''))
  if tag=='img':self.images.append(a)
 def handle_endtag(self,tag):
  if tag in ('script','style'):self.hidden-=1;self.inschema=False
  if not self.hidden:self.text.append(' ')
 def handle_data(self,data):
  if self.inschema:self.schema.append(json.loads(data))
  if not self.hidden:self.text.append(data)
 def visible(self):return ' '.join(' '.join(self.text).split())
cache={}
def load(path):
 if path in cache:return cache[path]
 if live:
  url='https://buildpcbs.com'+path
  for _ in range(5):
   try:
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Cache-Control':'no-cache'}),timeout=45) as r:
     assert r.status==200;value=r.read().decode();break
   except urllib.error.HTTPError as e:
    if e.code in (301,302,307,308):url=urllib.parse.urljoin(url,e.headers['Location'])
    else:raise
  else:raise AssertionError('redirect loop '+path)
 else:
  p=ROOT/'dist'/path.lstrip('/')
  if p.is_dir():p=p/'index.html'
  value=p.read_text()
 cache[path]=value;return value
assert len(posts)==10
assert len({p['slug'] for p in posts})==len({p['title'] for p in posts})==len({p['description'] for p in posts})==10
assert [p['editorialDate'] for p in posts]==[f'2026-12-{i}' for i in range(11,21)]
linktargets=set()
for post in posts:
 assert len(post['metaTitle'])<=65
 path=f'/blog/{post["slug"]}/';body=load(path);p=Page(body);visible=p.visible()
 assert p.h1==1,(path,p.h1)
 assert p.canonical==['https://buildpcbs.com'+path],(path,p.canonical)
 assert p.meta['description']==post['description']
 assert p.meta['og:title']==post['metaTitle']
 assert '<title>'+post['metaTitle'].replace('&','&amp;')+'</title>' in body
 for section in post['sections']:
  for paragraph in section['paragraphs']:assert paragraph in visible,(path,paragraph[:50])
 assert 'Published 20 December 2026' in visible
 assert f'Editorial date: {int(post["editorialDate"][-2:])} December 2026' in visible
 article=[x for x in p.schema if x.get('@type')=='Article'];assert len(article)==1
 assert article[0]['datePublished']==article[0]['dateModified']=='2026-12-20'
 assert article[0]['mainEntityOfPage']=='https://buildpcbs.com'+path
 image=next(i for i in p.images if i.get('src')==f'/blog-diagrams/{post["slug"]}.svg');assert image.get('alt')==' → '.join(post['diagram'])
 svg=load(image['src']);ET.fromstring(svg)
 ids=set(re.findall(r'\bid="([^"]+)"',body))
 for link in p.links:
  if link.startswith('#') and link!='#':assert link[1:] in ids,(path,link)
  if link.startswith('/') and not link.startswith('/cdn-cgi/') and link!='/':linktargets.add(link.split('#')[0])
index=Page(load('/blog/'))
assert index.h1==1
for post in posts:assert f'/blog/{post["slug"]}/' in index.links
assert '/blog/how-to-design-a-pcb' in index.links
feed=ET.fromstring(load('/rss.xml'));items=feed.findall('./channel/item');assert len(items)>=11
for post in posts:
 item=next(i for i in items if i.findtext('link')==f'https://buildpcbs.com/blog/{post["slug"]}/')
 assert item.findtext('pubDate')=='Sun, 20 Dec 2026 00:00:00 GMT'
sitemap=ET.fromstring(load('/sitemap.xml'));locations=[n.text for n in sitemap.iter() if n.tag.endswith('loc')]
assert len(locations)==len(set(locations))
for post in posts:assert f'https://buildpcbs.com/blog/{post["slug"]}/' in locations
# Existing source bodies/dates remain byte-identical to production baseline.
for file in ['src/app/blog/[slug]/page.tsx','src/app/blog/how-to-design-a-pcb/HowToDesignClient.tsx','src/app/blog/how-to-design-a-pcb/page.tsx']:
 old=subprocess.check_output(['git','show','17ea3ae:'+file],cwd=ROOT);assert old==(ROOT/file).read_bytes(),file
old_index=subprocess.check_output(['git','show','17ea3ae:src/app/blog/page.tsx'],cwd=ROOT).decode()
new_index=(ROOT/'src/app/blog/page.tsx').read_text().replace('import { NewBlogList } from "@/components/BlogRollout";\n','').replace('        <NewBlogList />\n','')
assert old_index==new_index,'existing index content changed'
assert '/blog/' in load('/'),'homepage crawlable journal link'
# Uniqueness guard supplements the recorded editorial intent review.
def shingles(text):
 words=re.findall(r'\w+',text.lower());return set(zip(*(words[i:] for i in range(5))))
bodies=[' '.join(p for s in post['sections'] for p in s['paragraphs']) for post in posts]
max_similarity=0
for a,b in combinations(bodies,2):
 sa,sb=shingles(a),shingles(b);score=len(sa&sb)/min(len(sa),len(sb));max_similarity=max(max_similarity,score);assert score<.08,score
if live:
 for target in sorted(linktargets):
  value=load(target)
  if target.endswith('.xml'):ET.fromstring(value)
  else:assert '<html' in value.lower(),target
print(json.dumps({'mode':'live' if live else 'built','newArticles':10,'visibleParagraphsVerified':60,'rssItems':len(items),'sitemapURLs':len(locations),'internalDestinations':len(linktargets),'maxSharedFiveWordShingleFraction':round(max_similarity,4),'existingBodies':'unchanged','passed':True},indent=2))
