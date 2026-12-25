export type Project = {
  slug: string;
  title: string;
  type: string;
  description: string;
  tags: string[];
  /** 16:10 screenshot in public/projects, 2000x1250 */
  image: string;
  /** 16:10 art behind the screenshot, 1600x1000 */
  backdrop: string;
  alt: string;
  /** Links: give any that exist. `demo` is a video. */
  live?: string;
  demo?: string;
  repo?: string;
};

export const projects: Project[] = [
  {
    slug: 'clip-captions',
    title: 'Clip Captions',
    type: 'AI SaaS',
    description: 'Automatic transcription and styled captions for short-form video, with word-level sync.',
    tags: ['React', 'Redis', 'BullMQ', 'FFmpeg'],
    image: '/projects/clip-captions.webp',
    backdrop: '/projects/backdrops/clip-captions.webp',
    alt: 'Clip Captions landing page with a video preview',
    demo: 'https://youtu.be/JaFKp1tLvxs',
    repo: 'https://github.com/literalmock/quicksubs',
  },
  {
    slug: 'nexventure',
    title: 'NexVenture',
    type: 'MERN platform',
    description: 'One place for founders, investors, mentors and students to connect, with a Node.js and Express API on MongoDB and a React client.',
    tags: ['MongoDB', 'Express', 'React', 'Node.js'],
    image: '/projects/nexventure.webp',
    backdrop: '/projects/backdrops/nexventure.webp',
    alt: 'NexVenture landing page with a live dealroom panel',
    live: 'https://nex-venture-backend.vercel.app',
    repo: 'https://github.com/literalmock/NexVenture',
  },
  {
    slug: 'mifo',
    title: 'mifo',
    type: 'Terminal system monitor',
    description: 'Live macOS system monitor for the terminal: CPU, memory, disk, network, battery and thermals. Pure Go, no root, no cgo.',
    tags: ['Go', 'Bubble Tea', 'TUI', 'macOS'],
    image: '/projects/mifo.webp',
    backdrop: '/projects/backdrops/mifo.webp',
    alt: 'mifo overview screen with CPU, memory, disk and network panels in a terminal',
    repo: 'https://github.com/literalmock/mifo',
  },
  {
    slug: 'homelab-media-stack',
    title: 'Homelab Media Stack',
    type: 'Self-hosted infrastructure',
    description: 'Self-hosted media server in Docker with one-command setup. The installer measures RAM and disk, sizes the stack to fit, and wires every service together.',
    tags: ['Docker', 'Python', 'Bash', 'Tailscale'],
    image: '/projects/homelab-media-stack.webp',
    backdrop: '/projects/backdrops/homelab-media-stack.webp',
    alt: 'Homelab Media Stack architecture diagram showing how its Docker services connect',
    demo: 'https://youtu.be/dGYlsbN71Lw',
    repo: 'https://github.com/literalmock/Homelab-Media-Stack',
  },
  {
    slug: 'devmate',
    title: 'DevMate',
    type: 'Networking platform',
    description: 'Developer matching with skill-based discovery, REST APIs, JWT auth and schema validation.',
    tags: ['Node.js', 'Express', 'MongoDB', 'Zod'],
    image: '/projects/devmate.webp',
    backdrop: '/projects/backdrops/devmate.webp',
    alt: 'DevMate feed with a swipeable developer profile card',
    repo: 'https://github.com/literalmock/DevMate',
  },
  {
    slug: 'password-generator',
    title: 'Password Generator',
    type: 'Frontend utility',
    description: 'Responsive tool with configurable length and character rules.',
    tags: ['React', 'Vite', 'CSS'],
    image: '/projects/password-generator.webp',
    backdrop: '/projects/backdrops/password-generator.webp',
    alt: 'Password generator showing a large password above a length slider and options',
    live: 'https://password-generator-eke.pages.dev',
    repo: 'https://github.com/literalmock/Password-Generator',
  },
];
