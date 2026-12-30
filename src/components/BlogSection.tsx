import { formatDate, loadBody, posts } from '../posts';

const upcoming = ['How I think about rate limiting', 'Queues, retries & idempotency'];

export default function BlogSection() {
  return (
    <section id="blog" aria-labelledby="blog-heading" className="pt-28 md:pt-36" data-reveal>
      <h1 id="blog-heading" className="h1 mb-8">Blogs</h1>
      {posts.length > 0 && (
        <ul className="post-list">
          {posts.map((p) => (
            <li key={p.slug}>
              {/* Fetch the article on hover, so it is ready by the time it is clicked. */}
              <a href={`/blogs/${p.slug}`} onPointerEnter={() => { loadBody(p.slug).catch(() => {}); }}>
                <h2>{p.title}</h2>
                <p>{p.description}</p>
                <span className="post-meta">
                  {p.date && <><time dateTime={p.date}>{formatDate(p.date)}</time><span aria-hidden="true">·</span></>}
                  {p.minutes} min read
                  {p.draft && <span className="chip">Draft, only on localhost</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <h2 className="upcoming-title">Coming up</h2>
      <ul className="upcoming">{upcoming.map((title) => <li key={title}>{title}</li>)}</ul>
    </section>
  );
}
