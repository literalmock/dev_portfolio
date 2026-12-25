import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { projects } from '../projects';
import ProjectView, { type View } from './ProjectView';
import ProjectShowcase, { urlFor } from './ProjectShowcase';

const readSlug = () => {
  const slug = new URLSearchParams(location.search).get('p');
  return projects.some((p) => p.slug === slug) ? slug : null;
};

export default function ProjectsSection() {
  // The URL (?p=slug) decides which project is open, so Back closes it and links can be shared.
  const [view, setView] = useState<View | null>(() => {
    const slug = readSlug();
    return slug ? { id: 0, slug, closing: false, fly: false } : null;
  });
  const leaving = useRef(false);

  const sync = useCallback(() => {
    leaving.current = false;
    const slug = readSlug();
    setView((v) => {
      if (!slug) return v && { ...v, closing: true };
      // Reopening the project that is still flying home turns it around mid-air.
      if (v && (!v.closing || v.slug === slug)) return { ...v, slug, closing: false };
      return { id: (v?.id ?? 0) + 1, slug, closing: false, fly: true };
    });
  }, []);

  useEffect(() => {
    addEventListener('popstate', sync);
    return () => removeEventListener('popstate', sync);
  }, [sync]);

  const open = (e: MouseEvent, slug: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // let the browser open a new tab
    e.preventDefault();
    history.scrollRestoration = 'manual'; // set on this entry, so Back does not fight the closing animation
    history.pushState({ project: true }, '', urlFor(slug));
    sync();
  };

  const close = useCallback(() => {
    if (leaving.current || !readSlug()) return;
    if (history.state?.project) { leaving.current = true; history.back(); return; }
    history.replaceState(null, '', '/projects'); // arrived by direct link: nothing to go back to
    sync();
  }, [sync]);

  const step = useCallback((by: number) => {
    const from = projects.findIndex((p) => p.slug === readSlug());
    if (leaving.current || from < 0) return;
    history.replaceState(history.state, '', urlFor(projects[(from + by + projects.length) % projects.length].slug));
    sync();
  }, [sync]);

  const closed = useCallback(() => setView((v) => (v?.closing ? null : v)), []);

  return (
    <section id="work" aria-labelledby="work-heading" className="pt-28 md:pt-36">
      <div data-reveal>
        <h1 id="work-heading" className="h1">Projects</h1>
        <p className="mt-3 mb-10 text-[var(--muted)]">Things I built, broke and fixed.</p>
      </div>
      <ProjectShowcase current={view?.slug ?? null} onOpen={open} />
      {view && createPortal(<ProjectView key={view.id} view={view} onClose={close} onStep={step} onClosed={closed} />, document.body)}
    </section>
  );
}
