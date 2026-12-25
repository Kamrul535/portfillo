import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Layers, MessageSquare, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProjectItem } from '../data/kamrulProfile';

interface ProjectLightboxProps {
  project: ProjectItem | null;
  onClose: () => void;
  onAskAboutProject: (project: ProjectItem) => void;
}

export const ProjectLightbox: React.FC<ProjectLightboxProps> = ({
  project,
  onClose,
  onAskAboutProject,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-project-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#101319] shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            {/* Top visual */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#151922]">
              {!imgError ? (
                <img
                  src={project.imagePath}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className={`h-full w-full ${
                    project.imageFit === 'contain'
                      ? 'object-contain bg-[#0B0D12] p-3'
                      : 'object-cover'
                  }`}
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#141821] to-[#0B0D12] p-6 text-center">
                  <Layers className="h-8 w-8 text-[#E5A93C]" />
                  <span className="font-display text-lg font-medium text-[#F2F4F8]">
                    {project.title}
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101319] via-transparent to-black/30" />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#08090C]/80 text-[#F2F4F8] transition-colors hover:bg-[#08090C] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-6 p-6 sm:p-8">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#9CA3AF]">
                  <span className="text-[#E5A93C]">{project.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.domain}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{project.period}</span>
                </div>

                <h3
                  id="lightbox-project-title"
                  className="font-display text-2xl font-semibold tracking-tight text-[#F2F4F8] sm:text-3xl"
                >
                  {project.title}
                </h3>

                <p className="text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                  {project.summary}
                </p>
              </div>

              {/* Impact & Stack */}
              <div className="grid gap-6 border-y border-white/[0.08] py-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-[#9CA3AF]">Primary Outcome</p>
                  <p className="mt-1.5 text-sm font-medium text-[#F2F4F8]">{project.impact}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#9CA3AF]">Architecture &amp; Stack</p>
                  <p className="mt-1.5 text-sm text-[#CBD5E1]">
                    {project.stack.join(' · ')}
                  </p>
                </div>
              </div>

              {/* Engineering Highlights */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-[#F2F4F8]">
                  Engineering Highlights
                </h4>
                <ul className="space-y-2.5">
                  {project.highlights.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[#CBD5E1]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5A93C]"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onAskAboutProject(project);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-4 py-2.5 text-xs font-semibold text-[#08090C] transition-colors hover:bg-[#F2BA52] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B749]"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ask AI Agent About This Build</span>
                </button>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-medium text-[#F2F4F8] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C] whitespace-nowrap shrink-0"
                  >
                    <span>Visit {project.domain}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
