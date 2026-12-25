import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { projects } from '../projects';
import ProjectStage from './ProjectStage';
import TechList from './TechList';

const LAST = projects.length - 1;
const clamp = (n: number, max = 1) => Math.min(max, Math.max(0, n));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const urlFor = (slug: string) => `/projects?p=${slug}`;

/** `current` is the project open in ProjectView. Its picture is hidden here because it has flown there. */
type Props = { current: string | null; onOpen: (e: MouseEvent, slug: string) => void };

/** One pinned picture: scrolling wipes each project over the last while its name rolls into place. */
export default function ProjectShowcase({ current, onOpen }: Props) {
  const outer = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const step = () => (outer.current!.offsetHeight - stage.current!.offsetHeight) / LAST;
  const pin = () => parseFloat(getComputedStyle(stage.current!).top);

  // Scroll distance becomes a position from 0 to the last project. Each project rests
  // for a while before the next one starts to move.
  useEffect(() => {
    const layers = [...stage.current!.querySelectorAll<HTMLElement>('.frame-layer')];
    let raf = 0;
    const paint = () => {
      raf = 0;
      const raw = clamp((pin() - outer.current!.getBoundingClientRect().top) / step(), LAST);
      const whole = Math.floor(raw), t = clamp((raw - whole - 0.2) / 0.6);
      const at = calm() ? Math.round(raw) : whole + t * t * (3 - 2 * t);
      layers.forEach((layer, i) => {
        const arrived = clamp(at - i + 1), covered = clamp(at - i);
        layer.style.visibility = arrived === 0 || covered === 1 ? 'hidden' : '';
        layer.style.clipPath = arrived === 1 ? '' : `inset(${(1 - arrived) * 100}% 0 0 0)`;
        (layer.firstElementChild as HTMLElement).style.transform = covered ? `translateY(${covered * -14}%)` : '';
      });
      names.current!.style.transform = `translateY(${(-at * 100) / projects.length}%)`;
      setActive(Math.round(at));
    };
    const ask = () => { raf ||= requestAnimationFrame(paint); };
    paint();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, []);

  const go = useCallback((i: number, behavior: ScrollBehavior = calm() ? 'instant' : 'smooth') => {
    scrollTo({ top: scrollY + outer.current!.getBoundingClientRect().top - pin() + i * step(), behavior });
  }, []);

  // When next/previous is used while a project is open, move the page to match,
  // so the picture has the right place to land.
  const last = useRef(current);
  useEffect(() => {
    if (current && last.current && current !== last.current) go(projects.findIndex((p) => p.slug === current), 'instant');
    last.current = current;
  }, [current, go]);

  const p = projects[active];
  return (
    <div ref={outer} className="pinned">
      <div ref={stage} className="pinned-stage">
        <a href={urlFor(p.slug)} data-open={p.slug} className="tile" aria-haspopup="dialog" aria-label={`Open ${p.title}`} onClick={(e) => onOpen(e, p.slug)}>
          <div className="frame-view" style={{ visibility: current ? 'hidden' : undefined }}>
            {projects.map((q) => (
              <div key={q.slug} className="frame-layer">
                <div className="shot" data-shot={q.slug} style={{ visibility: current === q.slug ? 'hidden' : undefined }}><ProjectStage project={q} eager /></div>
              </div>
            ))}
          </div>
        </a>
        <div className="frame-names" aria-hidden="true"><div ref={names}>{projects.map((q) => <span key={q.slug}>{q.title}</span>)}</div></div>
        <div key={p.slug} className="frame-copy">
          <h2 className="sr-only">{p.title}</h2>
          <p className="max-w-[60ch] text-[var(--muted)]">{p.description}</p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <TechList tags={p.tags} />
            <div className="flex gap-6">
              {p.demo && <a className="out-link" href={p.demo} target="_blank" rel="noreferrer" aria-label={`Watch the ${p.title} demo on YouTube`}><Play size={14} aria-hidden="true" /> Watch demo</a>}
              {p.live && <a className="out-link" href={p.live} target="_blank" rel="noreferrer" aria-label={`${p.title} live site`}>Live site <ArrowUpRight size={15} aria-hidden="true" /></a>}
              {p.repo && <a className="out-link" href={p.repo} target="_blank" rel="noreferrer" aria-label={`${p.title} on GitHub`}>GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>}
            </div>
          </div>
        </div>
      </div>
      <nav className="steps" aria-label="Projects">
        {projects.map((q, i) => <button key={q.slug} onClick={() => go(i)} aria-label={q.title} aria-current={i === active || undefined}><i /></button>)}
      </nav>
    </div>
  );
}
