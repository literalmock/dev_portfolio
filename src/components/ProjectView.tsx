import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, Play, X } from 'lucide-react';
import { projects, type Project } from '../projects';
import ProjectStage from './ProjectStage';
import TechList from './TechList';

export type View = { id: number; slug: string; closing: boolean; fly: boolean };

const OUT = 'cubic-bezier(.16,1,.3,1)';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const shotOf = (slug: string) => document.querySelector<HTMLElement>(`[data-shot="${slug}"]`);

type Props = { view: View; onClose: () => void; onStep: (by: number) => void; onClosed: () => void };

/** The opened project: its tile's screenshot flies up into place, then flies home on close. */
export default function ProjectView({ view, onClose, onStep, onClosed }: Props) {
  const { slug, closing, fly } = view;
  const project = projects.find((p) => p.slug === slug)!;
  const scroller = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const info = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const mounted = useRef(false);
  const shown = useRef(slug);
  const [under, setUnder] = useState<Project | null>(null); // previous project, kept below the wipe

  // Tile and open view are both 16:10, so one translate + uniform scale covers the trip
  // and the browser can run it off the main thread.
  useLayoutEffect(() => {
    const first = !mounted.current;
    mounted.current = true;
    if (first && !fly) return;
    const el = frame.current!, layers = [backdrop.current!, bar.current!, info.current!];
    const calm = reduced();
    const tile = shotOf(slug);
    if (closing) tile?.scrollIntoView({ block: 'nearest', behavior: 'instant' });

    // Read where things are now (possibly mid-flight) before replacing the running animations.
    const style = getComputedStyle(el);
    const now = { transform: style.transform, radius: style.borderRadius, opacity: style.opacity };
    const fades = layers.map((l) => (first ? '0' : getComputedStyle(l).opacity));
    [el, ...layers].forEach((n) => n.getAnimations().forEach((a) => a.cancel()));

    const to = el.getBoundingClientRect(), from = tile?.getBoundingClientRect();
    const scale = from && !calm ? from.width / to.width : 1;
    const home = from && !calm ? `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${scale})` : 'none';
    const homeRadius = `${16 / scale}px`;
    const timing: KeyframeAnimationOptions = { duration: calm ? 160 : closing ? 480 : 700, easing: OUT, fill: 'both' };

    const flight = el.animate([{ transform: first ? home : now.transform }, { transform: closing ? home : 'none' }], timing);
    el.animate([{ borderRadius: first ? homeRadius : now.radius }, { borderRadius: closing ? homeRadius : '16px' }], timing);
    if (calm) el.animate([{ opacity: first ? 0 : now.opacity }, { opacity: closing ? 0 : 1 }], timing);
    layers.forEach((l, i) => l.animate([{ opacity: fades[i] }, { opacity: closing ? 0 : 1 }], {
      duration: calm ? 160 : closing ? (i ? 140 : 380) : 420, delay: closing || calm || !i ? 0 : 160, easing: 'ease-out', fill: 'both',
    }));
    // Pick up the tile's hover zoom so the hand-off has no jump.
    const lifted = tile?.querySelector('.stage-screen');
    if (first && !calm && lifted) stage.current!.querySelector('.stage-screen')!.animate([{ transform: getComputedStyle(lifted).transform }, { transform: 'none' }], { duration: 700, easing: OUT });

    let live = true;
    flight.finished.then(() => { if (live && closing) onClosed(); }, () => { /* interrupted */ });
    return () => { live = false; };
    // Only opening and closing fly; stepping between projects uses the wipe below.
  }, [closing]);

  // Next / previous: the new screenshot wipes up over the old one.
  useLayoutEffect(() => {
    if (shown.current === slug) return;
    const previous = projects.find((p) => p.slug === shown.current)!;
    shown.current = slug;
    scroller.current!.scrollTop = 0;
    if (reduced()) return;
    setUnder(previous);
    const wipe = stage.current!.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 650, easing: OUT });
    wipe.finished.then(() => setUnder(null), () => { /* replaced by a newer wipe */ });
    return () => wipe.cancel();
  }, [slug]);

  // While open, the page behind is inert and does not scroll. Focus moves in, then back to the tile.
  useEffect(() => {
    if (closing) return;
    const app = document.getElementById('root')!, html = document.documentElement;
    const gap = innerWidth - html.clientWidth;
    app.inert = true;
    html.style.overflow = 'hidden';
    html.style.paddingRight = gap ? `${gap}px` : '';
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      app.inert = false;
      html.style.overflow = html.style.paddingRight = '';
      document.querySelector<HTMLElement>(`[data-open="${shown.current}"]`)?.focus({ preventScroll: true });
    };
  }, [closing]);

  useEffect(() => () => { history.scrollRestoration = 'auto'; }, []);

  useEffect(() => {
    if (closing) return;
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return; // Cmd/Alt + arrow is browser history
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [closing, onClose, onStep]);

  return (
    <div className="pv" data-closing={closing || undefined} role="dialog" aria-modal="true" aria-labelledby="pv-title">
      <div className="pv-backdrop" ref={backdrop} />
      <div className="pv-scroll" ref={scroller} onClick={(e) => { if (!(e.target as HTMLElement).closest('.pv-frame,.pv-info')) onClose(); }}>
        <div className="pv-body">
          <div className="pv-frame" ref={frame}>
            {under && <div className="stage"><ProjectStage project={under} eager decorative /></div>}
            <div key="current" className="stage" ref={stage}><ProjectStage project={project} eager /></div>
          </div>
          <div className="pv-info" ref={info}>
            <div key={slug} className="pv-copy">
              <div>
                <h2 id="pv-title" className="pv-title">{project.title}</h2>
                <p className="mt-2 text-[var(--muted)]">{project.type}</p>
              </div>
              <div>
                <p className="max-w-[60ch]">{project.description}</p>
                <div className="mt-4"><TechList tags={project.tags} /></div>
                <div className="mt-6 flex flex-wrap gap-3">
                  {project.demo && <a className="pv-link solid" href={project.demo} target="_blank" rel="noreferrer"><Play size={16} aria-hidden="true" /> Watch demo</a>}
                  {project.live && <a className="pv-link solid" href={project.live} target="_blank" rel="noreferrer">Visit live site <ArrowUpRight size={16} aria-hidden="true" /></a>}
                  {project.repo && <a className={'pv-link' + (project.live || project.demo ? '' : ' solid')} href={project.repo} target="_blank" rel="noreferrer"><Github size={16} aria-hidden="true" /> View on GitHub</a>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pv-bar" ref={bar}>
        <button className="pv-btn" onClick={() => onStep(-1)} aria-label="Previous project"><ArrowLeft size={18} /></button>
        <button className="pv-btn" onClick={() => onStep(1)} aria-label="Next project"><ArrowRight size={18} /></button>
        <button className="pv-btn" ref={closeButton} onClick={onClose} aria-label="Close project"><X size={18} /></button>
      </div>
    </div>
  );
}
