import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { formatDate, loadBody, posts, type Post } from '../posts';
import Comments from './Comments';
import ReadingPill from './ReadingPill';

export default function BlogPost({ post }: { post: Post }) {
  const article = useRef<HTMLElement>(null);
  const [html, setHtml] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const next = posts[posts.indexOf(post) + 1];

  useEffect(() => {
    let live = true;
    loadBody(post.slug).then((body) => { if (live) setHtml(body); }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [post]);

  // A shared link to a section: the browser looked for it before the article had loaded.
  useEffect(() => {
    if (html && location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' });
  }, [html]);

  const copy = async (e: MouseEvent) => {
    const button = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
    if (!button) return;
    const done = await navigator.clipboard.writeText(button.closest('.code')!.querySelector('pre')!.innerText).then(() => true, () => false);
    button.textContent = done ? 'Copied' : 'Copy failed';
    setTimeout(() => { button.textContent = 'Copy'; }, 1600);
  };

  return (
    <div className="post pt-28 md:pt-36">
      <article ref={article} id="post-top">
        <header className="post-head">
          <a href="/blogs" className="post-back"><ArrowLeft size={15} aria-hidden="true" /> All blogs</a>
          <h1>{post.title}</h1>
          <p className="post-meta">
            {post.date && <><time dateTime={post.date}>{formatDate(post.date)}</time><span aria-hidden="true">·</span></>}
            {post.minutes} min read
            {post.draft && <span className="chip">Draft, only on localhost</span>}
          </p>
        </header>
        {failed
          ? <p className="py-10 text-[var(--muted)]">This post didn't load. Refresh the page to try again.</p>
          : html !== null && <div className="prose" onClick={copy} dangerouslySetInnerHTML={{ __html: html }} />}
      </article>
      {html !== null && (
        <>
          {next && (
            <a href={`/blogs/${next.slug}`} className="post-next">
              <span>Read next</span>
              <strong>{next.title} <ArrowRight size={18} aria-hidden="true" /></strong>
            </a>
          )}
          <Comments slug={post.slug} />
          <ReadingPill post={post} article={article} />
        </>
      )}
    </div>
  );
}
