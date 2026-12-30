import { useEffect, useRef } from 'react';

const ORIGIN = 'https://utteranc.es';
const theme = () => (document.documentElement.dataset.theme === 'dark' ? 'github-dark' : 'github-light');

/** Comments stored as GitHub issues, one issue per post (utteranc.es). */
export default function Comments({ slug }: { slug: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = box.current!;
    // Deferred so StrictMode's mount, unmount, mount in development loads it once.
    const timer = setTimeout(() => {
      const script = document.createElement('script');
      script.src = `${ORIGIN}/client.js`;
      script.async = true;
      script.crossOrigin = 'anonymous';
      Object.entries({ repo: 'literalmock/dev_portfolio', 'issue-term': `blog: ${slug}`, label: 'comments', theme: theme() }).forEach(([k, v]) => script.setAttribute(k, v));
      host.append(script);
    });
    const watch = new MutationObserver(() => {
      host.querySelector('iframe')?.contentWindow?.postMessage({ type: 'set-theme', theme: theme() }, ORIGIN);
    });
    watch.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    return () => { clearTimeout(timer); watch.disconnect(); host.replaceChildren(); };
  }, [slug]);

  return (
    <section className="comments" aria-labelledby="comments-heading">
      <h2 id="comments-heading">Comments</h2>
      <div ref={box} />
    </section>
  );
}
