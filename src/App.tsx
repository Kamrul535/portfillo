import React, { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  Linkedin,
  Loader2,
  Mail,
  MessageSquare,
  Mic,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { KAMRUL_PROFILE, type GraphicDesignItem, type ProjectItem } from './data/kamrulProfile';
import { Navbar } from './components/Navbar';
import { ProjectLightbox } from './components/ProjectLightbox';
import { VoiceAgentDrawer } from './components/VoiceAgentDrawer';

type ProjectFilter = 'all' | ProjectItem['category'];

const FILTER_OPTIONS: { id: ProjectFilter; label: string }[] = [
  { id: 'all', label: 'All Works' },
  { id: 'fullstack', label: 'Full-Stack Web' },
  { id: 'fintech', label: 'Fintech & Commerce' },
  { id: 'mobile-python', label: 'Mobile & Python' },
];

const MARQUEE_ITEMS = [
  'Python & FastAPI',
  'Docker & Kubernetes',
  'Terraform & GitHub Actions CI/CD',
  'Prometheus · Grafana · Loki',
  'Linux Scripting',
  'Django & Next.js',
  'Symfony & Spring Boot',
  'OWASP & Penetration Testing',
  'ICPC Regional 2025',
];

export default function App() {
  const [activeFilter, setActiveFilter] = useState<ProjectFilter>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedDesign, setSelectedDesign] = useState<GraphicDesignItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [portraitFailed, setPortraitFailed] = useState(false);

  // AI Agent Drawer state
  const [agentOpen, setAgentOpen] = useState(false);
  const [agentMode, setAgentMode] = useState<'voice' | 'chat'>('voice');
  const [agentPrompt, setAgentPrompt] = useState<string | null>(null);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactResult, setContactResult] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const openAgent = (mode: 'voice' | 'chat' = 'voice', prompt?: string) => {
    setAgentMode(mode);
    setAgentPrompt(prompt ?? null);
    setAgentOpen(true);
  };

  const filteredProjects =
    activeFilter === 'all'
      ? KAMRUL_PROFILE.projects
      : KAMRUL_PROFILE.projects.filter((p) => p.category === activeFilter);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactResult(null);
    setContactSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          message: contactMessage,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        sent?: boolean;
        mailtoUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not send message.');
      }
      setContactResult({
        type: data.sent ? 'success' : 'error',
        text: data.sent
          ? 'Email delivered directly to Kamrul at kamrulhasan232535@gmail.com.'
          : data.error ||
            'Email could not be delivered directly from this server. Please reach Kamrul at kamrulhasan232535@gmail.com.',
      });
      if (data.sent) {
        setContactName('');
        setContactEmail('');
        setContactMessage('');
      }
    } catch (err) {
      setContactResult({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send message right now.',
      });
    } finally {
      setContactSubmitting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#08090C] text-[#F2F4F8]">
        <Navbar onOpenAgent={(mode) => openAgent(mode ?? 'voice')} />

        <main>
          {/* HERO SECTION: Split-Screen + Full-Width 4-Column KPI Strip */}
          <section className="mx-auto max-w-[1200px] px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
            <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Column: Editorial Typographic Hierarchy */}
              <motion.div
                initial={{ opacity: 0.92, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between lg:col-span-7"
              >
                <div className="space-y-6">
                  <p className="text-xs font-mono tracking-wide text-[#9CA3AF]">
                    Dhaka, Bangladesh · Full Stack Developer, DevOps &amp; Cybersecurity
                  </p>

                  <h1
                    style={{ textWrap: 'balance' }}
                    className="font-display text-[clamp(2.35rem,4.4vw,3.75rem)] font-semibold leading-[1.06] tracking-tight text-[#F2F4F8]"
                  >
                    Engineering resilient full-stack systems &amp; automated cloud platforms.
                  </h1>

                  <p className="max-w-2xl text-base leading-relaxed text-[#CBD5E1] sm:text-[17px]">
                    I’m <span className="font-medium text-[#F2F4F8]">Kamrul Hasan</span>, a Software
                    Engineer with 1+ year of production experience at Softdro Software Service
                    Company. I architect platforms across{' '}
                    <span className="text-[#F2F4F8]">Python (FastAPI &amp; Django)</span>,{' '}
                    <span className="text-[#F2F4F8]">Next.js</span>,{' '}
                    <span className="text-[#F2F4F8]">Symfony</span>,{' '}
                    <span className="text-[#F2F4F8]">Spring Boot</span>, and{' '}
                    <span className="text-[#F2F4F8]">Flutter</span> — backed by{' '}
                    <span className="text-[#F2F4F8]">Docker, Kubernetes, Terraform, GitHub Actions CI/CD</span>,{' '}
                    <span className="text-[#F2F4F8]">Prometheus/Grafana/Loki</span> observability,{' '}
                    <span className="text-[#F2F4F8]">Linux scripting</span>, and OWASP security.
                  </p>
                </div>

                {/* Primary & Secondary Actions */}
                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => openAgent('voice')}
                    className="inline-flex items-center gap-2.5 rounded-lg bg-[#E5A93C] px-5 py-3 text-sm font-semibold text-[#08090C] transition-colors duration-150 hover:bg-[#F2BA52] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B749] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090C]"
                  >
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    <span>Ask My Voice AI Agent</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openAgent('chat')}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#101319] px-5 py-3 text-sm font-medium text-[#F2F4F8] transition-colors duration-150 hover:border-[#E5A93C]/50 hover:text-[#E5A93C] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    <span>Text Chat</span>
                  </button>

                  <a
                    href={KAMRUL_PROFILE.liveResumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-2 py-3 text-sm font-medium text-[#CBD5E1] transition-colors duration-150 hover:text-[#E5A93C] whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span>Live Resume</span>
                  </a>
                </div>
              </motion.div>

              {/* Right Column: Studio-Framed Portrait Container */}
              <motion.div
                initial={{ opacity: 0.92, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5"
              >
                <div className="relative h-full min-h-[380px] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#EAECEF] via-[#D8DCE3] to-[#11151E]">
                  {!portraitFailed ? (
                    <img
                      src={KAMRUL_PROFILE.photoUrl}
                      alt="Portrait of Kamrul Hasan, Full Stack Developer and Software Engineer"
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitFailed(true)}
                      className="h-full w-full object-cover object-top lg:h-full"
                    />
                  ) : (
                    <div className="flex h-full min-h-[380px] flex-col items-center justify-center bg-[#12161F] p-8 text-center">
                      <span className="font-display text-3xl font-semibold text-[#F2F4F8]">
                        KH
                      </span>
                      <span className="mt-2 text-sm text-[#9CA3AF]">Kamrul Hasan</span>
                    </div>
                  )}

                  {/* Measured bottom contrast scrim */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#08090C] via-[#08090C]/75 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                    <div>
                      <p className="font-display text-lg font-semibold text-[#F2F4F8]">
                        Kamrul Hasan
                      </p>
                      <p className="text-xs text-[#CBD5E1]">
                        Junior Software Engineer · Softdro (2025 – 2026)
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={KAMRUL_PROFILE.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Kamrul Hasan GitHub Profile"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#08090C]/80 text-[#F2F4F8] transition-colors hover:border-[#E5A93C] hover:text-[#E5A93C]"
                      >
                        <Github className="h-4 w-4" />
                      </a>
                      <a
                        href={KAMRUL_PROFILE.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Kamrul Hasan LinkedIn Profile"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#08090C]/80 text-[#F2F4F8] transition-colors hover:border-[#E5A93C] hover:text-[#E5A93C]"
                      >
                        <Linkedin className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Full-Width 4-Column KPI Strip Below Hero Split */}
            <div className="mt-12 grid grid-cols-2 border-y border-white/[0.08] lg:grid-cols-4">
              {KAMRUL_PROFILE.metrics.map((metric, idx) => (
                <div
                  key={metric.label}
                  className={`py-6 ${
                    idx > 0 ? 'lg:border-l lg:border-white/[0.08] lg:pl-8' : ''
                  } ${idx % 2 === 1 ? 'border-l border-white/[0.08] pl-6 lg:pl-8' : 'pr-6'} ${
                    idx >= 2 ? 'border-t border-white/[0.08] lg:border-t-0' : ''
                  }`}
                >
                  <p className="font-display text-2xl font-semibold tracking-tight text-[#F2F4F8] tabular-nums sm:text-3xl">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs text-[#9CA3AF] sm:text-sm">{metric.label}</p>
                </div>
              ))}
            </div>
          </section>

          {/* SUBTLE EDITORIAL MARQUEE DIVIDER */}
          <div
            aria-hidden="true"
            className="overflow-hidden border-y border-white/[0.06] bg-[#0B0D12] py-3.5"
          >
            <div className="animate-marquee items-center gap-8 text-xs font-mono text-[#9CA3AF]">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <React.Fragment key={idx}>
                  <span className="whitespace-nowrap">{item}</span>
                  <span className="text-[#E5A93C]">·</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* WORK EXPERIENCE SECTION */}
          <section
            id="experience"
            className="mx-auto max-w-[1200px] px-6 py-20 lg:py-24"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="grid gap-10 lg:grid-cols-12 lg:gap-12"
            >
              <div className="space-y-4 lg:col-span-5">
                <p className="text-xs font-mono text-[#E5A93C]">01. Experience</p>
                <h2
                  style={{ textWrap: 'balance' }}
                  className="font-display text-3xl font-semibold tracking-tight text-[#F2F4F8] sm:text-4xl"
                >
                  Production software engineering at Softdro.
                </h2>
                <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
                  Delivered full-stack web platforms and high-throughput APIs across fintech,
                  corporate web, and e-commerce products with verified 1-year engineering
                  certification.
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      openAgent(
                        'chat',
                        'Walk me through Kamrul’s responsibilities and 40% API optimization at Softdro Software Service Company.'
                      )
                    }
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#E5A93C] transition-colors hover:text-[#F8DDA4] cursor-pointer"
                  >
                    <span>Ask AI Agent about Softdro experience</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7">
                {KAMRUL_PROFILE.experience.map((exp) => (
                  <div
                    key={exp.company}
                    className="rounded-2xl border border-white/[0.08] bg-[#101319] p-6 sm:p-8"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-6">
                      <div>
                        <h3 className="font-display text-xl font-semibold text-[#F2F4F8] sm:text-2xl">
                          {exp.role}
                        </h3>
                        <p className="mt-1 text-sm text-[#CBD5E1]">
                          {exp.company} · {exp.location}
                        </p>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="font-mono text-sm font-medium text-[#E5A93C] tabular-nums">
                          {exp.period}
                        </p>
                        <p className="mt-1 text-xs text-[#9CA3AF]">{exp.credential}</p>
                      </div>
                    </div>

                    <ul className="mt-6 space-y-4">
                      {exp.bullets.map((bullet, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3.5 text-sm leading-relaxed text-[#CBD5E1]"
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
                ))}
              </div>
            </motion.div>
          </section>

          {/* SELECTED PROJECTS SECTION */}
          <section
            id="projects"
            className="border-t border-white/[0.08] bg-[#0B0D12]/60 py-20 lg:py-24"
          >
            <div className="mx-auto max-w-[1200px] px-6">
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                <div className="space-y-3">
                  <p className="text-xs font-mono text-[#E5A93C]">02. Selected Works</p>
                  <h2
                    style={{ textWrap: 'balance' }}
                    className="font-display text-3xl font-semibold tracking-tight text-[#F2F4F8] sm:text-4xl"
                  >
                    Platforms engineered for speed &amp; scale.
                  </h2>
                </div>

                {/* Segmented Interactive Filter Tabs */}
                <div
                  role="tablist"
                  aria-label="Filter projects by category"
                  className="flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.08] bg-[#101319] p-1"
                >
                  {FILTER_OPTIONS.map((tab) => {
                    const active = activeFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveFilter(tab.id)}
                        className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#E5A93C] text-[#08090C]'
                            : 'text-[#9CA3AF] hover:text-[#F2F4F8]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Project Cards Grid */}
              <motion.div
                layout
                className="mt-10 grid gap-8 md:grid-cols-2"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project) => {
                    const imgFailed = failedImages[project.id];
                    return (
                      <motion.article
                        layout
                        key={project.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101319] transition-colors duration-200 hover:border-[#E5A93C]/40"
                      >
                        {/* 4:3 Showcase Image */}
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          aria-label={`Inspect ${project.title} details`}
                          className="relative aspect-[4/3] w-full overflow-hidden bg-[#141821] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                        >
                          {!imgFailed ? (
                            <img
                              src={project.imagePath}
                              alt={`${project.title} preview`}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                              }
                              className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                                project.imageFit === 'contain'
                                  ? 'object-contain bg-[#0B0D12] p-2'
                                  : 'object-cover'
                              }`}
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#141923] to-[#0B0D12] p-6 text-center">
                              <Layers className="h-8 w-8 text-[#E5A93C]" />
                              <span className="font-display text-lg font-medium text-[#F2F4F8]">
                                {project.title}
                              </span>
                            </div>
                          )}
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101319]/80 via-transparent to-transparent" />
                        </button>

                        {/* Card Body (Zero-Pill Unboxed Metadata) */}
                        <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#9CA3AF]">
                              <span className="text-[#E5A93C]">{project.categoryLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span>{project.domain}</span>
                            </div>

                            <h3 className="font-display text-xl font-semibold tracking-tight text-[#F2F4F8]">
                              <button
                                type="button"
                                onClick={() => setSelectedProject(project)}
                                className="text-left transition-colors hover:text-[#E5A93C] cursor-pointer"
                              >
                                {project.title}
                              </button>
                            </h3>

                            <p className="text-sm leading-relaxed text-[#CBD5E1]">
                              {project.summary}
                            </p>
                          </div>

                          <div className="mt-6 space-y-4 border-t border-white/[0.06] pt-4">
                            <p className="text-xs font-mono text-[#9CA3AF]">
                              {project.stack.join(' · ')}
                            </p>

                            <div className="flex items-center justify-between gap-4">
                              <button
                                type="button"
                                onClick={() => setSelectedProject(project)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2F4F8] transition-colors hover:text-[#E5A93C] cursor-pointer"
                              >
                                <span>View Case Study</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>

                              {project.liveUrl && (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-[#9CA3AF] transition-colors hover:text-[#F2F4F8]"
                                >
                                  <span>{project.domain}</span>
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            </div>
          </section>

          {/* GRAPHIC DESIGN GALLERY */}
          <section
            id="designs"
            className="mx-auto max-w-[1200px] border-t border-white/[0.08] px-6 py-20 lg:py-24"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-10"
            >
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-mono text-[#E5A93C]">03. Graphic Design</p>
                <h2
                  style={{ textWrap: 'balance' }}
                  className="font-display text-3xl font-semibold tracking-tight text-[#F2F4F8] sm:text-4xl"
                >
                  Campaign banners &amp; brand visuals.
                </h2>
                <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
                  Promotional and e-commerce storefront banners created for Feribazar and Alif Cart.
                  Click any banner to inspect it full-width.
                </p>
              </div>

              <div className="space-y-8">
                {KAMRUL_PROFILE.graphicDesigns.map((design) => (
                  <article
                    key={design.id}
                    className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101319] transition-colors duration-200 hover:border-[#E5A93C]/40"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedDesign(design)}
                      aria-label={`Inspect ${design.title} full size`}
                      className="block w-full overflow-hidden bg-[#0B0D12] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                    >
                      <img
                        src={design.imagePath}
                        alt={design.title}
                        referrerPolicy="no-referrer"
                        className="h-auto w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                      />
                    </button>

                    <div className="flex flex-col gap-3 border-t border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-5">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#9CA3AF]">
                          <span className="text-[#E5A93C]">{design.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{design.client}</span>
                        </div>
                        <h3 className="font-display text-lg font-semibold tracking-tight text-[#F2F4F8]">
                          {design.title}
                        </h3>
                        <p className="max-w-3xl text-sm leading-relaxed text-[#CBD5E1]">
                          {design.summary}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedDesign(design)}
                        className="inline-flex shrink-0 items-center gap-1.5 self-start text-xs font-semibold text-[#F2F4F8] transition-colors hover:text-[#E5A93C] sm:self-center cursor-pointer"
                      >
                        <span>View Full Size</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </motion.div>
          </section>

          {/* TECHNICAL SKILLS MATRIX */}
          <section
            id="skills"
            className="mx-auto max-w-[1200px] border-t border-white/[0.08] px-6 py-20 lg:py-24"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-12"
            >
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-mono text-[#E5A93C]">04. Technical Arsenal</p>
                <h2
                  style={{ textWrap: 'balance' }}
                  className="font-display text-3xl font-semibold tracking-tight text-[#F2F4F8] sm:text-4xl"
                >
                  Full-stack, DevOps automation &amp; security rigor.
                </h2>
                <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
                  Engineering across Python (FastAPI &amp; Django), TypeScript, Java, PHP, and Dart —
                  automated with Docker, Kubernetes, Terraform, GitHub Actions CI/CD, Linux scripting,
                  and Prometheus / Grafana / Loki observability.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {KAMRUL_PROFILE.skills.map((group) => (
                  <div
                    key={group.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#101319] p-6"
                  >
                    <h3 className="font-display text-base font-semibold text-[#F2F4F8]">
                      {group.label}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                      {group.items.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </section>

          {/* EDUCATION & CERTIFICATIONS */}
          <section
            id="education"
            className="border-t border-white/[0.08] bg-[#0B0D12]/60 py-20 lg:py-24"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto grid max-w-[1200px] gap-10 px-6 lg:grid-cols-12 lg:gap-12"
            >
              {/* Education */}
              <div className="space-y-6 lg:col-span-5">
                <div className="space-y-2">
                  <p className="text-xs font-mono text-[#E5A93C]">05. Education</p>
                  <h2 className="font-display text-3xl font-semibold tracking-tight text-[#F2F4F8]">
                    Academic Foundation
                  </h2>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#101319] p-6 sm:p-7">
                  <p className="font-mono text-xs text-[#E5A93C] tabular-nums">
                    {KAMRUL_PROFILE.education.period}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#F2F4F8]">
                    {KAMRUL_PROFILE.education.university}
                  </h3>
                  <p className="mt-1 text-sm text-[#CBD5E1]">
                    {KAMRUL_PROFILE.education.degree}
                  </p>
                  <p className="mt-4 border-t border-white/[0.06] pt-4 text-sm text-[#9CA3AF]">
                    {KAMRUL_PROFILE.education.honor}
                  </p>
                </div>
              </div>

              {/* Certifications & Achievements */}
              <div className="space-y-6 lg:col-span-7">
                <div className="space-y-2">
                  <p className="text-xs font-mono text-[#E5A93C]">
                    06. Certifications &amp; Competitive Coding
                  </p>
                  <h2 className="font-display text-3xl font-semibold tracking-tight text-[#F2F4F8]">
                    Verified Milestones
                  </h2>
                </div>

                <div className="divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-[#101319]">
                  {KAMRUL_PROFILE.certifications.map((cert) => (
                    <div
                      key={cert.title}
                      className="flex items-start gap-4 p-5 sm:px-7 sm:py-5"
                    >
                      <ShieldCheck
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#E5A93C]"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="text-sm font-semibold text-[#F2F4F8] sm:text-base">
                          {cert.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF] sm:text-sm">
                          {cert.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </section>

          {/* REAL-TIME AI AGENT SPOTLIGHT + DIRECT CONTACT */}
          <section
            id="contact"
            className="mx-auto max-w-[1200px] border-t border-white/[0.08] px-6 py-20 lg:py-24"
          >
            <div className="grid gap-12 lg:grid-cols-12">
              {/* Left: Direct Channels & AI Agent Launch */}
              <div className="space-y-8 lg:col-span-5">
                <div className="space-y-3">
                  <p className="text-xs font-mono text-[#E5A93C]">07. Connect</p>
                  <h2
                    style={{ textWrap: 'balance' }}
                    className="font-display text-3xl font-semibold tracking-tight text-[#F2F4F8] sm:text-4xl"
                  >
                    Let’s build something reliable &amp; fast.
                  </h2>
                  <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
                    Want instant answers about my tech stack, Softdro experience, or project
                    architecture? Start a real-time voice conversation with my AI assistant or send
                    a direct inquiry.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openAgent('voice')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-4 py-2.5 text-xs font-semibold text-[#08090C] transition-colors hover:bg-[#F2BA52] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Launch Voice AI Agent</span>
                  </button>
                  <a
                    href={KAMRUL_PROFILE.liveResumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#101319] px-4 py-2.5 text-xs font-medium text-[#F2F4F8] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C] whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Live Resume</span>
                  </a>
                </div>

                <div className="space-y-3.5 border-t border-white/[0.08] pt-6 text-sm">
                  <a
                    href={`mailto:${KAMRUL_PROFILE.email}`}
                    className="flex items-center gap-3 text-[#CBD5E1] transition-colors hover:text-[#E5A93C]"
                  >
                    <Mail className="h-4 w-4 text-[#9CA3AF]" aria-hidden="true" />
                    <span>{KAMRUL_PROFILE.email}</span>
                  </a>
                  <div className="flex items-center gap-3 text-[#CBD5E1]">
                    <Phone className="h-4 w-4 text-[#9CA3AF]" aria-hidden="true" />
                    <span className="font-mono text-xs tabular-nums">
                      {KAMRUL_PROFILE.phones.join(' · ')}
                    </span>
                  </div>
                  <a
                    href={KAMRUL_PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-[#CBD5E1] transition-colors hover:text-[#E5A93C]"
                  >
                    <Github className="h-4 w-4 text-[#9CA3AF]" aria-hidden="true" />
                    <span>{KAMRUL_PROFILE.githubHandle}</span>
                  </a>
                  <a
                    href={KAMRUL_PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-[#CBD5E1] transition-colors hover:text-[#E5A93C]"
                  >
                    <Linkedin className="h-4 w-4 text-[#9CA3AF]" aria-hidden="true" />
                    <span>{KAMRUL_PROFILE.linkedinHandle}</span>
                  </a>
                </div>
              </div>

              {/* Right: Direct Inquiry Form */}
              <div className="lg:col-span-7">
                <form
                  onSubmit={handleContactSubmit}
                  className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#101319] p-6 sm:p-8"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[#CBD5E1]"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Jane Doe"
                        className="w-full rounded-lg border border-white/10 bg-[#08090C] px-3.5 py-2.5 text-sm text-[#F2F4F8] placeholder:text-[#6B7280] focus:border-[#E5A93C] focus:outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#CBD5E1]"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="recruiter@company.com"
                        className="w-full rounded-lg border border-white/10 bg-[#08090C] px-3.5 py-2.5 text-sm text-[#F2F4F8] placeholder:text-[#6B7280] focus:border-[#E5A93C] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#CBD5E1]"
                    >
                      Project or Opportunity Details
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Share your role, project timeline, or technical requirements..."
                      className="w-full resize-none rounded-lg border border-white/10 bg-[#08090C] px-3.5 py-2.5 text-sm text-[#F2F4F8] placeholder:text-[#6B7280] focus:border-[#E5A93C] focus:outline-none"
                    />
                  </div>

                  {contactResult && (
                    <div
                      className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs ${
                        contactResult.type === 'success'
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                          : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                      }`}
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{contactResult.text}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <button
                      type="submit"
                      disabled={contactSubmitting}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-5 py-2.5 text-sm font-semibold text-[#08090C] transition-colors hover:bg-[#F2BA52] disabled:opacity-50 cursor-pointer"
                    >
                      {contactSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>{contactSubmitting ? 'Sending...' : 'Send Message'}</span>
                    </button>

                    <a
                      href={`mailto:${KAMRUL_PROFILE.email}`}
                      className="text-xs text-[#9CA3AF] transition-colors hover:text-[#E5A93C]"
                    >
                      Or email directly
                    </a>
                  </div>
                </form>
              </div>
            </div>
          </section>
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-white/[0.08] py-8">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 text-xs text-[#9CA3AF] sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Kamrul Hasan · Dhaka, Bangladesh</p>
            <div className="flex items-center gap-6">
              <a
                href={KAMRUL_PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#F2F4F8]"
              >
                GitHub
              </a>
              <a
                href={KAMRUL_PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#F2F4F8]"
              >
                LinkedIn
              </a>
              <a
                href={KAMRUL_PROFILE.liveResumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#F2F4F8]"
              >
                Live Resume
              </a>
            </div>
          </div>
        </footer>

        {/* Modals & Drawers */}
        <ProjectLightbox
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onAskAboutProject={(project) =>
            openAgent(
              'chat',
              `Explain the architecture, tech stack (${project.stack.join(', ')}), and Kamrul's engineering contributions on ${project.title}.`
            )
          }
        />

        <AnimatePresence>
          {selectedDesign && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selectedDesign.title}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setSelectedDesign(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-6xl overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D12] shadow-2xl"
              >
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4">
                  <div>
                    <p className="font-mono text-xs text-[#E5A93C]">
                      {selectedDesign.category} · {selectedDesign.client}
                    </p>
                    <h3 className="font-display text-base font-semibold text-[#F2F4F8] sm:text-lg">
                      {selectedDesign.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedDesign(null)}
                    aria-label="Close banner preview"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-[#9CA3AF] transition-colors hover:bg-white/5 hover:text-[#F2F4F8] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="bg-[#08090C] p-3 sm:p-6">
                  <img
                    src={selectedDesign.imagePath}
                    alt={selectedDesign.title}
                    referrerPolicy="no-referrer"
                    className="max-h-[72vh] w-full rounded-lg object-contain"
                  />
                </div>
                <div className="border-t border-white/[0.08] px-5 py-4 text-sm text-[#CBD5E1]">
                  {selectedDesign.summary}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <VoiceAgentDrawer
          isOpen={agentOpen}
          initialMode={agentMode}
          initialPrompt={agentPrompt}
          onClose={() => setAgentOpen(false)}
          onClearInitialPrompt={() => setAgentPrompt(null)}
        />
      </div>
    </MotionConfig>
  );
}
