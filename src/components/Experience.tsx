import { motion } from "motion/react";
import { Briefcase } from "lucide-react";
import { experience } from "../data";

const BG_IMAGE =
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1920&q=80';

function sectionStyle(): React.CSSProperties {
  return {
    backgroundColor: '#0A0A0A',
    color: '#F5F5F5',
    backgroundImage: `linear-gradient(rgba(0,0,0,0.72), rgba(0,0,0,0.72)), url(${BG_IMAGE})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
}

export function Experience() {
  return (
    <section
      id="experience"
      className="relative z-10 flex flex-col px-[clamp(1.5rem,8vw,5rem)] py-[clamp(2.5rem,6vw,5rem)]"
      style={sectionStyle()}
    >
      {/* Label */}
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
        <Briefcase className="h-4 w-4" aria-hidden />
        04 — Experience
      </p>

      <hr className="my-[2vw] border-none border-t border-white/20 opacity-100" />

      {/* Hero title */}
      <h2 className="text-[clamp(3rem,11vw,7rem)] font-black leading-[0.85] uppercase tracking-tight">
        Work
        <br />
        &amp;
        <br />
        Growth
      </h2>

      <hr className="my-[2vw] border-none border-t border-white/20 opacity-100" />

      {/* Timeline */}
      <div className="flex flex-col gap-0">
        {experience.map((exp, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex gap-8 sm:gap-12"
          >
            {/* Left: timeline spine */}
            <div className="hidden sm:flex flex-col items-center pt-1">
              <div className="w-2 h-2 bg-[#D4FF00] shrink-0 mt-1" />
              {index < experience.length - 1 && (
                <div className="w-px flex-1 bg-white/10 mt-2" />
              )}
            </div>

            {/* Right: card */}
            <div className="flex-1 min-w-0 border border-white/10 bg-white/[0.03] p-6 sm:p-8 mb-6 hover:border-[#D4FF00]/30 transition-colors duration-300 group">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#F5F5F5] group-hover:text-[#D4FF00] transition-colors duration-300">
                    {exp.title}
                  </h3>
                  <p className="mt-2 font-mono text-[9px] uppercase tracking-[.2em] text-[#D4FF00]">
                    {exp.role}
                  </p>
                </div>

                <div className="flex flex-col items-start sm:items-end gap-2">
                  <span className="border border-white/10 px-3 py-1 font-mono text-[9px] uppercase tracking-[.15em] text-white/40">
                    {exp.date}
                  </span>
                  {exp.location && (
                    <span className="font-mono text-[9px] uppercase tracking-[.15em] text-white/25">
                      {exp.location}
                    </span>
                  )}
                </div>
              </div>

              {/* Details */}
              <ul className="space-y-3">
                {exp.details.map((detail, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-[11px] text-white/50 leading-relaxed"
                  >
                    <span className="shrink-0 font-mono text-[#D4FF00] mt-px">/</span>
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        ))}
      </div>

      <hr className="my-[2vw] border-none border-t border-white/20 opacity-100" />

      <p className="max-w-[50ch] text-[clamp(1rem,2.5vw,1.35rem)] leading-relaxed text-white/70">
        Hacktoberfest 2025 and GirlScript Summer of Code &mdash; merged PRs, code reviews, and
        collaboration across global repos.
      </p>
    </section>
  );
}