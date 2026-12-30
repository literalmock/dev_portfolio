/// <reference types="vite/client" />

export type Post = {
  slug: string;
  title: string;
  description: string;
  /** YYYY-MM-DD, or empty when the file gives none */
  date: string;
  minutes: number;
  draft: boolean;
  headings: { id: string; text: string; depth: number }[];
};

const metas = import.meta.glob<Post | null>('/blogs/*.md', { eager: true, query: '?meta', import: 'default' });
const bodies = import.meta.glob<string>('/blogs/*.md', { query: '?body', import: 'default' });

const entries = Object.entries(metas).flatMap(([file, post]) => (post ? [{ file, post }] : []));

/** Newest first; posts with no date go last. */
export const posts = entries.map((e) => e.post).sort((a, b) => b.date.localeCompare(a.date));
export const findPost = (path: string) => posts.find((p) => path === `/blogs/${p.slug}`);
export const loadBody = (slug: string) => bodies[entries.find((e) => e.post.slug === slug)!.file]();

export const formatDate = (date: string) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
