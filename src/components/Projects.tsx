import { useCallback, useEffect, useRef, useState, Fragment } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, Code2 } from "lucide-react";
import { projects } from "../data";

type Project = (typeof projects)[number];

const BG_IMAGE =
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1920&q=80';

function sectionStyle(): React.CSSProperties {
  return {
    backgroundColor: '#0A0A0A',
    color: '#F5F5F5',
    backgroundImage: `linear-gradient(rgba(0,0,0,0.72), rgba(0,0,0,0.72)), url(${BG_IMAGE})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
}

function ProjectCardContent({ project }: { project: Project }) {
  return (
    <>
      {project.link && (
        
          <a href={project.link}
                target="_blank"
                rel="noreferrer"
                className="absolute inset-0 z-20"
                aria-label={`View ${project.title}`}
              >
          </a>
      )}                              

      {/* Preview image */}
      <div className="relative -mx-6 -mt-6 mb-5 h-44 overflow-hidden border-b border-white/10 bg-[#080808] z-10 pointer-events-none">
        {project.image ? (
          <img
            src={project.image}
            alt={`${project.title} preview`}
            className="w-full h-full object-cover opacity-40 group-hover:opacity-90 group-hover:scale-105 transition-all duration-700 grayscale group-hover:grayscale-0"
            loading="lazy"
            onError={(e) => {
              if (project.link) {
                (e.target as HTMLImageElement).src = `https://image.thum.io/get/width/600/crop/600/noanimate/${project.link}`;
              } else {
                (e.target as HTMLImageElement).style.display = 'none';
              }
            }}
          />
        ) : project.link ? (
          <img
            src={`https://image.thum.io/get/width/600/crop/600/noanimate/${project.link}`}
            alt={`${project.title} preview`}
            className="w-full h-full object-cover opacity-40 group-hover:opacity-90 group-hover:scale-105 transition-all duration-700 grayscale group-hover:grayscale-0"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-[#0A0A0A]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent opacity-80 group-hover:opacity-30 transition-opacity duration-500" />
      </div>

      {/* Date */}
      <div className="pointer-events-none relative z-10 flex items-center justify-between mb-4">
        <Code2 className="w-5 h-5 text-white/20 group-hover:text-[#D4FF00] transition-colors duration-300" />
        <span className="font-mono text-[9px] uppercase tracking-[.2em] text-[#D4FF00]">
          {project.date}
        </span>
      </div>

      {/* Title & subtitle */}
      <div className="pointer-events-none relative z-10 flex-grow">
        <h3 className="text-xl font-black uppercase tracking-tight text-[#F5F5F5] mb-1 group-hover:text-[#D4FF00] transition-colors duration-300 leading-tight">
          {project.title}
        </h3>
        <p className="font-mono text-[9px] uppercase tracking-[.15em] text-white/35 mb-4">
          {project.subtitle}
        </p>
        <p className="text-[11px] text-white/50 leading-relaxed">
          {project.details[0]}
        </p>
      </div>

      {/* Stack tags */}
      <div className="pointer-events-none relative z-10 mt-auto pt-5 border-t border-white/8">
        <div className="flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="font-mono text-[9px] uppercase tracking-[.12em] text-white/35 border border-white/10 px-2 py-1"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Hover arrow */}
      <div className="absolute bottom-4 right-5 text-3xl opacity-0 group-hover:opacity-20 text-[#D4FF00] transition-all duration-300 translate-x-3 group-hover:translate-x-0 pointer-events-none">
        →
      </div>
    </>
  );
}

function ProjectCardGrid({ project, index }: { project: Project; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex flex-col overflow-hidden border border-white/10 bg-white/[0.03] p-6 group transition-all duration-500 hover:border-[#D4FF00]/30 hover:-translate-y-1"
    >
      <ProjectCardContent project={project} />
    </motion.div>
  );
}

function ProjectCardCarousel({ project }: { project: Project }) {
  return (
    <div className="relative flex flex-col overflow-hidden border border-white/10 bg-white/[0.03] p-6 group transition-all duration-500 hover:border-[#D4FF00]/30 w-[min(26rem,calc(100vw-6rem))] shrink-0 snap-center snap-always self-stretch">
      <ProjectCardContent project={project} />
    </div>
  );
}

export function Projects() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncNav = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const pad = 6;
    setCanPrev(el.scrollLeft > pad);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - pad);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    syncNav();
    el.addEventListener('scroll', syncNav, { passive: true });
    const ro = new ResizeObserver(syncNav);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', syncNav);
      ro.disconnect();
    };
  }, [syncNav]);

  const scrollStrip = useCallback((direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(240, Math.floor(el.clientWidth * 0.75));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  }, []);

  return (
    <section
      id="projects"
      className="relative z-10 flex flex-col px-[clamp(1.5rem,8vw,5rem)] py-[clamp(2.5rem,6vw,5rem)]"
      style={sectionStyle()}
    >
      {/* Label */}
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
        <Code2 className="h-4 w-4" aria-hidden />
        03 — Projects
      </p>

      <hr className="my-[2vw] border-none border-t border-white/20 opacity-100" />

      {/* Hero title */}
      <h2 className="text-[clamp(3rem,11vw,7rem)] font-black leading-[0.85] uppercase tracking-tight">
        Ship
        <br />
        Real
        <br />
        Products
      </h2>

      <hr className="my-[2vw] border-none border-t border-white/20 opacity-100" />

      {/* Mobile: stacked grid */}
      <div className="grid grid-cols-1 gap-4 lg:hidden">
        {projects.map((project, index) => (
          <Fragment key={project.title}>
            <ProjectCardGrid project={project} index={index} />
          </Fragment>
        ))}
      </div>

      {/* Desktop: horizontal carousel */}
      <div className="hidden lg:flex items-center gap-4 -mx-[clamp(1.5rem,8vw,5rem)] px-[clamp(1.5rem,8vw,5rem)]">
        {/* Prev button */}
        <button
          type="button"
          onClick={() => scrollStrip(-1)}
          disabled={!canPrev}
          aria-label="Previous projects"
          className="shrink-0 self-center w-10 h-10 flex items-center justify-center border border-white/10 bg-white/[0.04] text-[#D4FF00] hover:border-[#D4FF00]/40 hover:bg-[#D4FF00]/[0.06] transition-colors disabled:opacity-20 disabled:pointer-events-none"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden />
        </button>

        {/* Scroll strip */}
        <div
          ref={scrollerRef}
          className="flex-1 min-w-0 flex gap-4 overflow-x-auto overflow-y-hidden scroll-smooth snap-x snap-mandatory py-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {projects.map((project) => (
            <Fragment key={project.title}>
              <ProjectCardCarousel project={project} />
            </Fragment>
          ))}
        </div>

        {/* Next button */}
        <button
          type="button"
          onClick={() => scrollStrip(1)}
          disabled={!canNext}
          aria-label="Next projects"
          className="shrink-0 self-center w-10 h-10 flex items-center justify-center border border-white/10 bg-white/[0.04] text-[#D4FF00] hover:border-[#D4FF00]/40 hover:bg-[#D4FF00]/[0.06] transition-colors disabled:opacity-20 disabled:pointer-events-none"
        >
          <ChevronRight className="w-5 h-5" aria-hidden />
        </button>
      </div>

      <hr className="my-[2vw] border-none border-t border-white/20 opacity-100" />

      
        <a href="https://github.com/AMANkumar0004"
        target="_blank"
        rel="noreferrer"
        className="inline-flex w-fit items-center gap-2 border border-[#D4FF00] bg-[#D4FF00] px-6 py-3 text-xs font-bold uppercase tracking-widest text-black transition-colors hover:border-white hover:bg-white"
      >
        View all on GitHub
      </a>
    </section>
  );
}