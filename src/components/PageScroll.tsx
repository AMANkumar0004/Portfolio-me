// src/components/PageScroll.tsx
import { Briefcase, Code2, BarChart2, Github, Layers, Rocket, Sparkles } from 'lucide-react';
import FlowArt, { FlowSection } from './ui/story-scroll';
import { personalInfo, projects, skills, experience, codingProfiles } from '../data';
import { Pill, LANGUAGES, DATABASES, TOOLS } from './ui/SkillPill';
const UNSPLASH = {
  code:      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1920&q=80',
  workspace: 'https://images.unsplash.com/photo-1517694712202-8dd079e65b7c?auto=format&fit=crop&w=1920&q=80',
  team:      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1920&q=80',
  launch:    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1920&q=80',
  contact:   'https://images.unsplash.com/photo-1556761175-5973dc0e32e7?auto=format&fit=crop&w=1920&q=80',
  coding:    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1920&q=80',
} as const;

function bg(img: string): React.CSSProperties {
  return {
    backgroundColor: '#0A0A0A',
    color: '#F5F5F5',
    backgroundImage: `linear-gradient(rgba(0,0,0,0.72),rgba(0,0,0,0.72)),url(${img})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
}

export function PageScroll() {
  return (
    <FlowArt aria-label="Portfolio">

      {/* 01 — About */}
      <FlowSection aria-label="About" style={bg(UNSPLASH.code)}>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
          <Sparkles className="h-4 w-4" aria-hidden />
          01 — About
        </p>
        <hr className="my-[2vw] border-none border-t border-white/20" />
        <h2 className="text-[clamp(3rem,12vw,10rem)] font-black leading-[0.85] uppercase tracking-tight">
          Build<br />Without<br />Limits
        </h2>
        <hr className="my-[2vw] border-none border-t border-white/20" />
        <p className="mt-auto max-w-[50ch] text-[clamp(1rem,2.5vw,1.5rem)] leading-relaxed text-gray-200">
          Hi, I'm {personalInfo.name} — a {personalInfo.role.toLowerCase()} crafting modern,
          scalable web apps with the MERN stack, real-time systems, and AI integrations.
        </p>
      </FlowSection>

      {/* 02 — Skills */}
      <FlowSection aria-label="Skills" style={bg(UNSPLASH.workspace)}>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
          <Layers className="h-4 w-4" aria-hidden />
          02 — Skills
        </p>
        <hr className="my-[2vw] border-none border-t border-white/20" />
        <h2 className="text-[clamp(3rem,12vw,10rem)] font-black leading-[0.85] uppercase tracking-tight">
          Stack<br />&amp;<br />Tools
        </h2>
        <hr className="my-[2vw] border-none border-t border-white/20" />

        <p className="mb-3 font-mono text-[9px] font-bold uppercase tracking-[.2em] text-white/30">
          Languages &amp; Frameworks
        </p>
        <div className="mb-6 flex flex-wrap gap-2">
          {LANGUAGES.map((s, i) => <Pill key={s.label} {...s} index={i} />)}
        </div>

        <p className="mb-3 font-mono text-[9px] font-bold uppercase tracking-[.2em] text-white/30">
          Databases &amp; Cloud
        </p>
        <div className="mb-6 flex flex-wrap gap-2">
          {DATABASES.map((s, i) => <Pill key={s.label} {...s} index={i} />)}
        </div>

        <p className="mb-3 font-mono text-[9px] font-bold uppercase tracking-[.2em] text-white/30">
          Tools &amp; Workflow
        </p>
        <div className="flex flex-wrap gap-2">
          {TOOLS.map((s, i) => <Pill key={s.label} {...s} index={i} />)}
        </div>

        <hr className="my-[2vw] border-none border-t border-white/20" />
        <p className="ml-auto max-w-[50ch] text-right text-[clamp(1rem,2.5vw,1.35rem)] leading-relaxed text-white/70">
          From REST APIs to Socket.io and Gemini-powered chat — I ship end-to-end products.
        </p>
      </FlowSection>

      {/* 03 — Projects (one FlowSection per project) */}
      {projects.map((project, i) => (
        <FlowSection key={project.title} aria-label={project.title} style={bg(UNSPLASH.team)}>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
            <Code2 className="h-4 w-4" aria-hidden />
            {String(i + 3).padStart(2, '0')} — Project
          </p>
          <hr className="my-[2vw] border-none border-t border-white/20" />
          <h2 className="text-[clamp(3rem,12vw,10rem)] font-black leading-[0.85] uppercase tracking-tight">
            {project.title.split(' ').map((word, wi) => (
              <span key={wi}>{word}<br /></span>
            ))}
          </h2>
          <hr className="my-[2vw] border-none border-t border-white/20" />
          <div className="flex flex-wrap gap-[3vw]">
            <div className="min-w-[200px] flex-1">
              <p className="mb-2 text-sm font-bold uppercase tracking-wider text-white/40">
                {project.subtitle}
              </p>
              <p className="text-[clamp(1rem,2vw,1.25rem)] leading-relaxed text-white/70">
                {project.details[0]}
              </p>
            </div>
            <div className="min-w-[200px] flex-1">
              <p className="mb-3 font-mono text-[9px] uppercase tracking-[.2em] text-white/30">Stack</p>
              <div className="flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="border border-white/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[.12em] text-white/40"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <hr className="my-[2vw] border-none border-t border-white/20" />
          {project.link && (
            
              <a href={project.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-fit items-center gap-2 border border-[#D4FF00] bg-[#D4FF00] px-6 py-3 text-xs font-bold uppercase tracking-widest text-black transition-colors hover:border-white hover:bg-white"
              aria-label={`View ${project.title}`}
            >
              View project →
            </a>
          )}
        </FlowSection>
      ))}

      {/* Experience */}
      <FlowSection aria-label="Experience" style={bg(UNSPLASH.launch)}>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
          <Briefcase className="h-4 w-4" aria-hidden />
          {String(projects.length + 3).padStart(2, '0')} — Experience
        </p>
        <hr className="my-[2vw] border-none border-t border-white/20" />
        <h2 className="text-[clamp(3rem,12vw,10rem)] font-black leading-[0.85] uppercase tracking-tight">
          Work<br />&amp;<br />Growth
        </h2>
        <hr className="my-[2vw] border-none border-t border-white/20" />
        <div className="flex flex-col gap-8">
          {experience.map((exp, i) => (
            <div key={i} className="border-l-2 border-[#D4FF00] pl-6">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight">{exp.title}</h3>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[.2em] text-[#D4FF00]">
                    {exp.role}
                  </p>
                </div>
                <span className="border border-white/10 px-3 py-1 font-mono text-[9px] uppercase tracking-[.15em] text-white/40">
                  {exp.date}
                </span>
              </div>
              <ul className="space-y-2">
                {exp.details.map((d, j) => (
                  <li key={j} className="flex items-start gap-3 text-[11px] text-white/50 leading-relaxed">
                    <span className="shrink-0 font-mono text-[#D4FF00]">/</span>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </FlowSection>

      {/* Coding Profiles */}
      <FlowSection aria-label="Coding Profiles" style={bg(UNSPLASH.coding)}>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
          <BarChart2 className="h-4 w-4" aria-hidden />
          {String(projects.length + 4).padStart(2, '0')} — Coding Profiles
        </p>
        <hr className="my-[2vw] border-none border-t border-white/20" />
        <h2 className="text-[clamp(3rem,12vw,10rem)] font-black leading-[0.85] uppercase tracking-tight">
          Practice<br />&amp;<br />Grind
        </h2>
        <hr className="my-[2vw] border-none border-t border-white/20" />
        <div className="flex flex-wrap gap-[3vw]">
          {codingProfiles.map((profile) => (
            
              <a key={profile.title}
              href={profile.profileUrl}
              target="_blank"
              rel="noreferrer"
              className="group min-w-[200px] flex-1 border border-white/10 bg-white/[0.03] p-6 hover:border-[#D4FF00]/40 transition-colors"
              aria-label={`Open ${profile.title} — ${profile.username}`}
            >
              <p className="text-sm font-bold uppercase tracking-wider group-hover:text-[#D4FF00] transition-colors">
                {profile.title}
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[.15em] text-white/35">
                @{profile.username}
              </p>
              <p className="mt-3 text-xs text-white/40 leading-relaxed">{profile.subtitle}</p>
            </a>
          ))}
        </div>
        <hr className="my-[2vw] border-none border-t border-white/20" />
        <p className="max-w-[50ch] text-[clamp(1rem,2.5vw,1.35rem)] leading-relaxed text-white/70">
          Consistent grinding across DSA sheets, contests, and structured problem sets.
        </p>
      </FlowSection>

      {/* Contact */}
      <FlowSection aria-label="Contact" style={bg(UNSPLASH.contact)}>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
          <Rocket className="h-4 w-4" aria-hidden />
          {String(projects.length + 5).padStart(2, '0')} — Let's connect
        </p>
        <hr className="my-[2vw] border-none border-t border-white/20" />
        <h2 className="text-[clamp(3rem,12vw,10rem)] font-black leading-[0.85] uppercase tracking-tight">
          Ready<br />To<br />Talk?
        </h2>
        <hr className="my-[2vw] border-none border-t border-white/20" />
        <p className="mt-auto max-w-[50ch] text-[clamp(1rem,2.5vw,1.35rem)] leading-relaxed text-white/70">
          Open to internships, collaborations, and interesting product ideas. Reach out anytime.
        </p>
        
          <a href="#contact"
          target="_blank"
          rel="noreferrer"
              aria-label="Get in touch"
          className="mt-6 inline-flex w-fit items-center gap-2 border border-[#D4FF00] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[#D4FF00] transition-colors hover:bg-[#D4FF00] hover:text-black"
        >
          Get in touch
        </a>
      </FlowSection>

    </FlowArt>
  );
}                                           