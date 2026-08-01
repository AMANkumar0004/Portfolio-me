// src/components/CodingProfiles.tsx
import { motion } from "motion/react";
import { BarChart2, ExternalLink } from "lucide-react";

const BG_IMAGE =
  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1920&q=80';

function sectionStyle(): React.CSSProperties {
  return {
    backgroundColor: '#0A0A0A',
    color: '#F5F5F5',
    backgroundImage: `linear-gradient(rgba(0,0,0,0.72), rgba(0,0,0,0.72)), url(${BG_IMAGE})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
}

// ✅ Replace with your actual LeetCode username
const LEETCODE_USERNAME = 'AmanKumar_2004';

// ✅ Put your tuf profile image in /public/tuf-profile.png
const TUF_IMAGE = '/tuf-profile.png';

const LEETCODE_CARD = `https://leetcard.jacoblin.cool/${LEETCODE_USERNAME}?theme=dark&font=baloo_2&ext=heatmap`;

export function CodingProfiles() {
  return (
    <section
      id="coding-profiles"
      className="relative z-10 flex flex-col px-[clamp(1.5rem,8vw,5rem)] py-[clamp(2.5rem,6vw,5rem)]"
      style={sectionStyle()}
    >
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
        <BarChart2 className="h-4 w-4" aria-hidden />
        06 — Coding Profiles
      </p>

      <hr className="my-[2vw] border-none border-t border-white/20 opacity-100" />

      <h2 className="text-[clamp(3rem,11vw,7rem)] font-black leading-[0.85] uppercase tracking-tight">
        Practice
        <br />
        &amp;
        <br />
        Grind
      </h2>

      <hr className="my-[2vw] border-none border-t border-white/20 opacity-100" />

      <div className="flex flex-wrap gap-[3vw]">

        {/* LeetCode */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="group relative min-w-[280px] flex-1 border border-white/10 bg-white/[0.04] overflow-hidden hover:border-[#D4FF00]/40 transition-colors duration-300"
        >
          
            href={`https://leetcode.com/u/${LEETCODE_USERNAME}/`}
            target="_blank"
            rel="noreferrer"
            className="absolute inset-0 z-20"
            aria-label="Open LeetCode profile"
          />

          <div className="pointer-events-none relative z-10 flex items-start justify-between gap-4 border-b border-white/8 p-5 pb-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#F5F5F5] group-hover:text-[#D4FF00] transition-colors">
                LeetCode
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[.15em] text-white/35">
                @{LEETCODE_USERNAME}
              </p>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-white/25 group-hover:text-[#D4FF00] transition-colors" aria-hidden />
          </div>

          <p className="pointer-events-none relative z-10 px-5 pt-2 text-[11px] text-white/40">
            Live stats &amp; heatmap
          </p>

          <div className="pointer-events-none relative z-10 mx-4 mb-4 mt-3 overflow-hidden border border-white/8 bg-[#080808]">
            <img
              src={LEETCODE_CARD}
              alt="LeetCode profile stats"
              className="w-full h-auto object-top object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-500"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        </motion.article>

        {/* TakeUForward */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="group relative min-w-[280px] flex-1 border border-white/10 bg-white/[0.04] overflow-hidden hover:border-[#D4FF00]/40 transition-colors duration-300"
        >
          
            href="https://takeuforward.org/profile/your-username"
            target="_blank"
            rel="noreferrer"
            className="absolute inset-0 z-20"
            aria-label="Open TakeUForward profile"
          />

          <div className="pointer-events-none relative z-10 flex items-start justify-between gap-4 border-b border-white/8 p-5 pb-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#F5F5F5] group-hover:text-[#D4FF00] transition-colors">
                TakeUForward
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[.15em] text-white/35">
                @your-username
              </p>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-white/25 group-hover:text-[#D4FF00] transition-colors" aria-hidden />
          </div>

          <p className="pointer-events-none relative z-10 px-5 pt-2 text-[11px] text-white/40">
            DSA sheet progress &amp; streak
          </p>

          <div className="pointer-events-none relative z-10 mx-4 mb-4 mt-3 overflow-hidden border border-white/8 bg-[#080808]">
            <img
              src={TUF_IMAGE}
              alt="TakeUForward profile"
              className="w-full h-auto object-top object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-500"
              loading="lazy"
              decoding="async"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        </motion.article>

      </div>

      <hr className="my-[2vw] border-none border-t border-white/20 opacity-100" />

      <p className="max-w-[50ch] text-[clamp(1rem,2.5vw,1.35rem)] leading-relaxed text-white/70">
        Consistent grinding across DSA sheets, contests, and structured problem sets — one
        submission at a time.
      </p>
    </section>
  );
}