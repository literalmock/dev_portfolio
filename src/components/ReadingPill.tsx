import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { Post } from '../posts';

const RADIUS = 20, LENGTH = 2 * Math.PI * RADIUS;

/** Shows the post's title and how much of the whole post has been read. It takes the dock's place while reading down
    the page, and gives it back on scrolling up. Click it for the list of sections. */
export default function ReadingPill({ post, article }: { post: Post; article: RefObject<HTMLElement | null> }) {
  const sections = [{ id: 'post-top', text: post.title, depth: 2 }, ...post.headings];
  const [active, setActive] = useState(0);
  const [started, setStarted] = useState(false);
  const [reading, setReading] = useState(false);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let raf = 0, last = scrollY, top = 0, range = 1, tops: number[] = [];
    // Positions are measured only when the article changes size, so scrolling never waits for layout.
    const measure = () => {
      const box = article.current!.getBoundingClientRect();
      top = box.top + scrollY;
      range = Math.max(1, box.height - innerHeight);
      tops = post.headings.map((h) => (document.getElementById(h.id)?.getBoundingClientRect().top ?? Infinity) + scrollY);
      ask();
    };
    const paint = () => {
      raf = 0;
      const done = Math.min(1, Math.max(0, (scrollY - top) / range));
      ring.current!.style.strokeDashoffset = `${LENGTH * (1 - done)}`;
      setStarted(done > 0.005);
      const line = scrollY + innerHeight * 0.3;
      const current = tops.filter((y) => y <= line).length;
      // A short last section may never reach that line, so finishing the article selects it.
      setActive(done === 1 ? post.headings.length : current);
      const moved = scrollY - last;
      if (scrollY < 160) setReading(false); else if (Math.abs(moved) > 4) setReading(moved > 0);
      last = scrollY;
    };
    const ask = () => { raf ||= requestAnimationFrame(paint); };
    const sizes = new ResizeObserver(measure);
    sizes.observe(article.current!);
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', measure);
    return () => { cancelAnimationFrame(raf); sizes.disconnect(); removeEventListener('scroll', ask); removeEventListener('resize', measure); };
  }, [post, article]);

  const shown = reading || open;
  useEffect(() => {
    document.body.toggleAttribute('data-reading', shown);
    return () => document.body.removeAttribute('data-reading');
  }, [shown]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); root.current?.querySelector('button')?.focus(); } };
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener('keydown', key);
    addEventListener('pointerdown', away);
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', away); };
  }, [open]);

  return createPortal(
    <div ref={root} className="rp" data-shown={shown || undefined} data-open={open || undefined}>
      <nav id="rp-list" className="rp-list" aria-label="Sections in this post">
        {sections.map((s, i) => (
          <a key={s.id} href={`#${s.id}`} className={s.depth > 2 ? 'sub' : ''} aria-current={i === active ? 'true' : undefined} onClick={() => setOpen(false)}>{s.text}</a>
        ))}
      </nav>
      <button className="rp-pill" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="rp-list" aria-label={`${post.title}: show sections`}>
        <span className="rp-title">{post.title}</span>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r={RADIUS} opacity=".18" />
          <circle ref={ring} cx="24" cy="24" r={RADIUS} strokeLinecap="round" strokeDasharray={LENGTH} strokeDashoffset={LENGTH} transform="rotate(-90 24 24)" opacity={started ? 1 : 0} />
        </svg>
      </button>
    </div>,
    document.body,
  );
}
