import { Cable, ListOrdered, Sparkles, type LucideIcon } from 'lucide-react';
import { techLogos } from '../techLogos';

/** For tools with no logo in Simple Icons. */
const fallback: Record<string, LucideIcon> = { BullMQ: ListOrdered, WebSockets: Cable, Groq: Sparkles };

export default function TechList({ tags }: { tags: string[] }) {
  return (
    <ul className="tech-list" aria-label="Built with">
      {tags.map((tag) => {
        const logo = techLogos[tag], Icon = fallback[tag];
        return (
          <li key={tag} className="tech">
            {logo ? <svg viewBox="0 0 24 24" fill={logo.color ?? 'var(--text)'} aria-hidden="true"><path d={logo.path} /></svg> : Icon && <Icon aria-hidden="true" />}
            {tag}
          </li>
        );
      })}
    </ul>
  );
}
