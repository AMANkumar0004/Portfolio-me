import { motion } from "motion/react";
import { Layers } from "lucide-react";
import { Pill, LANGUAGES, DATABASES, TOOLS } from "./ui/SkillPill";

const BG_IMAGE =
  'https://images.unsplash.com/photo-1517694712202-8dd079e65b7c?auto=format&fit=crop&w=1920&q=80';

function sectionStyle(): React.CSSProperties {
  return {
    backgroundColor: '#0A0A0A',
    color: '#F5F5F5',
    backgroundImage: `linear-gradient(rgba(0,0,0,0.72), rgba(0,0,0,0.72)), url(${BG_IMAGE})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 font-mono text-[9px] font-bold uppercase tracking-[.2em] text-white/30">
      {children}
    </p>
  );
}

export function Skills() {
  return (
    <section
      id="skills"
      className="relative z-10 flex flex-col px-[clamp(1.5rem,8vw,5rem)] py-[clamp(2.5rem,6vw,5rem)]"
      style={sectionStyle()}
    >
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
        <Layers className="h-4 w-4" aria-hidden />
        02 — Skills
      </p>
      <hr className="my-[2vw] border-none border-t border-white/20 opacity-100" />
      <h2 className="text-[clamp(3rem,11vw,7rem)] font-black leading-[0.85] uppercase tracking-tight">
        Stack<br />&amp;<br />Tools
      </h2>
      <hr className="my-[2vw] border-none border-t border-white/20 opacity-100" />

      <GroupLabel>Languages &amp; Frameworks</GroupLabel>
      <div className="mb-8 flex flex-wrap gap-2">
        {LANGUAGES.map((s, i) => <Pill key={s.label} {...s} index={i} />)}
      </div>

      <GroupLabel>Databases &amp; Cloud</GroupLabel>
      <div className="mb-8 flex flex-wrap gap-2">
        {DATABASES.map((s, i) => <Pill key={s.label} {...s} index={i} />)}
      </div>

      <GroupLabel>Tools &amp; Workflow</GroupLabel>
      <div className="flex flex-wrap gap-2">
        {TOOLS.map((s, i) => <Pill key={s.label} {...s} index={i} />)}
      </div>

      <hr className="my-[2vw] border-none border-t border-white/20 opacity-100" />
      <p className="max-w-[50ch] text-[clamp(1rem,2.5vw,1.35rem)] leading-relaxed text-white/70">
        From REST APIs to Socket.io and Gemini-powered chat — I ship end-to-end products.
      </p>
    </section>
  );
}