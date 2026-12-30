import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { Post } from '../posts';

const RADIUS = 18, LENGTH = 2 * Math.PI * RADIUS;

/** Shows the current section and a progress ring. It takes the dock's place while reading down
    the page, and gives it back on scrolling up. Click it for the list of sections. */
export default function ReadingPill({ post, article }: { post: Post; article: RefObject<HTMLElement | null> }) {
  const sections = [{ id: 'post-top', text: post.title, depth: 2 }, ...post.headings];
  const [active, setActive] = useState(0);
  const [percent, setPercent] = useState(0);
  const [reading, setReading] = useState(false);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let raf = 0, last = scrollY;
    const paint = () => {
      raf = 0;
      const box = article.current!.getBoundingClientRect();
      const done = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)));
      ring.current!.style.strokeDashoffset = `${LENGTH * (1 - done)}`;
      setPercent(Math.round(done * 100));
      const line = innerHeight * 0.3;
      let current = 0;
      post.headings.forEach((h, i) => { if ((document.getElementById(h.id)?.getBoundingClientRect().top ?? Infinity) <= line) current = i + 1; });
      // A short last section may never reach that line, so finishing the article selects it.
      setActive(done === 1 ? post.headings.length : current);
      const moved = scrollY - last;
      if (scrollY < 160) setReading(false); else if (Math.abs(moved) > 4) setReading(moved > 0);
      last = scrollY;
    };
    const ask = () => { raf ||= requestAnimationFrame(paint); };
    ask();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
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
      <button className="rp-pill" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="rp-list" aria-label={`Sections. Now reading: ${sections[active].text}`}>
        <i className="rp-dot" />
        <span className="rp-title"><span key={active}>{sections[active].text}</span></span>
        <span className="rp-num" aria-hidden="true">{percent}%</span>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r={RADIUS} opacity=".28" />
          <circle ref={ring} cx="24" cy="24" r={RADIUS} strokeLinecap="round" strokeDasharray={LENGTH} strokeDashoffset={LENGTH} transform="rotate(-90 24 24)" opacity={percent ? 1 : 0} />
        </svg>
      </button>
    </div>,
    document.body,
  );
}
