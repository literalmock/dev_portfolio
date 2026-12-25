import type { Project } from '../projects';

/** A project's picture: its screenshot sitting on its backdrop. Everything is sized in %,
    so the whole stage can be scaled as one piece when a project opens. */
export default function ProjectStage({ project, eager, decorative }: { project: Project; eager?: boolean; decorative?: boolean }) {
  const loading = eager ? 'eager' : 'lazy', decoding = eager ? 'sync' : 'async';
  return (
    <>
      <img className="stage-back" src={project.backdrop} alt="" width={1600} height={1000} loading={loading} decoding={decoding} />
      <img className="stage-screen" src={project.image} alt={decorative ? '' : project.alt} width={2000} height={1250} loading={loading} decoding={decoding} />
    </>
  );
}
