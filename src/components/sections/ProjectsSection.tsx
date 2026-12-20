import type { CSSProperties } from 'react';
import { SurfaceCard } from '../m3';
import { GithubActivityCard } from './GithubActivityCard';
import { PROJECTS } from '../../data/site';
import type { GithubStatsData } from '../../data/githubStats';

interface ProjectsSectionProps {
  githubStats: GithubStatsData;
}

export function ProjectsSection({ githubStats }: ProjectsSectionProps) {
  return (
    <section aria-label="Projects" className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {PROJECTS.map((project) => (
          <SurfaceCard
            key={project.id}
            level="default"
            radius="xl"
            interactive
            className="flex flex-col justify-between gap-5 p-5"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                  <md-icon
                    data-filled="true"
                    style={{ '--md-icon-size': '22px' } as CSSProperties}
                  >
                    {project.icon}
                  </md-icon>
                </span>
                <div className="min-w-0">
                  <h2 className="md-typescale-title-medium-emphasized m-0 truncate text-on-surface">
                    {project.name}
                  </h2>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-xs text-on-surface-variant tnum">
                    <span>{project.language}</span>
                    <span>·</span>
                    <span>{project.license}</span>
                    {project.releaseTag && (
                      <>
                        <span>·</span>
                        <span className="text-primary">{project.releaseTag}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <p className="md-typescale-body-medium m-0 text-on-surface-variant">
                {project.summary}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-sm bg-surface-container-high px-2 py-0.5 font-mono text-[11px] text-on-surface-variant"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <md-filled-tonal-button
                href={project.repoUrl}
                target="_blank"
                has-icon
              >
                <md-icon slot="icon">open_in_new</md-icon>
                Repository
              </md-filled-tonal-button>
            </div>
          </SurfaceCard>
        ))}
      </div>

      <GithubActivityCard stats={githubStats} />
    </section>
  );
}
