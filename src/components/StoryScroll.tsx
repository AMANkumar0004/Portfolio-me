import { Code2, Github, Layers, Rocket, Sparkles } from 'lucide-react';
import FlowArt, { FlowSection } from './ui/story-scroll';
import { personalInfo, projects, skills } from '../data';

const UNSPLASH = {
  code: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1920&q=80',
  workspace: 'https://images.unsplash.com/photo-1517694712202-8dd079e65b7c?auto=format&fit=crop&w=1920&q=80',
  team: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1920&q=80',
  launch: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1920&q=80',
  contact: 'https://images.unsplash.com/photo-1556761175-5973dc0e32e7?auto=format&fit=crop&w=1920&q=80',
} as const;

function sectionStyle(
  backgroundImage: string,
  backgroundColor: string,
  color: string,
): React.CSSProperties {
  return {
    backgroundColor,
    color,
    backgroundImage: `linear-gradient(rgba(0,0,0,0.72), rgba(0,0,0,0.72)), url(${backgroundImage})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
}

export function StoryScroll() {
  const featured = projects.slice(0, 3);

  return (
    <section id="story" className="relative z-10">
      <FlowArt aria-label="Portfolio story scroll">
        <FlowSection
          aria-label="Introduction"
          style={sectionStyle(UNSPLASH.code, '#0A0A0A', '#F5F5F5')}
        >
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
            <Sparkles className="h-4 w-4" aria-hidden />
            01 — About
          </p>
          <hr className="my-[2vw] border-none border-t border-white/40 opacity-100" />
          <div>
            <h2 className="text-[clamp(3rem,12vw,10rem)] font-bold leading-[0.85] uppercase tracking-tight">
              Build
              <br />
              Without
              <br />
              Limits
            </h2>
          </div>
          <hr className="my-[2vw] border-none border-t border-white/40 opacity-100" />
          <p className="mt-auto max-w-[50ch] text-[clamp(1rem,2.5vw,1.5rem)] font-normal leading-relaxed text-gray-200">
            Hi, I&apos;m {personalInfo.name} — a {personalInfo.role.toLowerCase()} crafting modern,
            scalable web apps with the MERN stack, real-time systems, and AI integrations.
          </p>
        </FlowSection>

        <FlowSection
          aria-label="Skills"
          style={sectionStyle(UNSPLASH.workspace, '#0A0A0A', '#F5F5F5')}
        >
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
            <Layers className="h-4 w-4" aria-hidden />
            02 — Skills
          </p>
          <hr className="my-[2vw] border-none border-t border-white/40" />
          <div>
            <h2 className="text-[clamp(3rem,12vw,10rem)] font-bold leading-[0.85] uppercase tracking-tight">
              Stack
              <br />
              &amp;
              <br />
              Tools
            </h2>
          </div>
          <hr className="my-[2vw] border-none border-t border-white/40" />
          <div className="flex flex-wrap gap-[3vw]">
              <div className="min-w-[180px] flex-1">
                <p className="mb-2 text-sm font-bold uppercase tracking-wider">Languages</p>
                <p className="text-[clamp(0.85rem,1.3vw,1.05rem)] leading-relaxed opacity-80">
                  {skills.languages.join(' · ')}
                </p>
              </div>
              <div className="min-w-[180px] flex-1">
                <p className="mb-2 text-sm font-bold uppercase tracking-wider">Tools</p>
                <p className="text-[clamp(0.85rem,1.3vw,1.05rem)] leading-relaxed opacity-80">
                  {skills.tools.join(' · ')}
                </p>
              </div>
          </div>
          <hr className="my-[2vw] border-none border-t border-white/40" />
          <p className="ml-auto max-w-[50ch] text-right text-[clamp(1rem,2.5vw,1.35rem)] leading-relaxed opacity-90">
            From REST APIs to Socket.io and Gemini-powered chat — I ship end-to-end products.
          </p>
        </FlowSection>

        <FlowSection
          aria-label="Projects"
          style={sectionStyle(UNSPLASH.team, '#0A0A0A', '#F5F5F5')}
        >
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
            <Code2 className="h-4 w-4" aria-hidden />
            03 — Projects
          </p>
          <hr className="my-[2vw] border-none border-t border-white/40" />
          <div>
            <h2 className="text-[clamp(3rem,12vw,10rem)] font-bold leading-[0.85] uppercase tracking-tight">
              Ship
              <br />
              Real
              <br />
              Products
            </h2>
          </div>
          <hr className="my-[2vw] border-none border-t border-white/40" />
          <div className="flex flex-wrap gap-[3vw]">
            {featured.map((project) => (
              <div key={project.title} className="min-w-[180px] flex-1">
                <p className="mb-2 text-sm font-bold uppercase tracking-wider">{project.title}</p>
                <p className="text-[clamp(0.85rem,1.3vw,1.05rem)] leading-relaxed opacity-80">
                  {project.subtitle}
                </p>
                <p className="mt-2 text-xs opacity-60">{project.stack.join(' · ')}</p>
              </div>
            ))}
          </div>
          <hr className="my-[2vw] border-none border-t border-white/40" />
          <a
            href="#projects"
            className="inline-flex w-fit items-center gap-2 border border-[#D4FF00] bg-[#D4FF00] px-6 py-3 text-xs font-bold uppercase tracking-widest text-black transition-colors hover:border-white hover:bg-white"
          >
            View all projects
          </a>
        </FlowSection>

        <FlowSection
          aria-label="Open source"
          style={sectionStyle(UNSPLASH.launch, '#0A0A0A', '#F5F5F5')}
        >
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
            <Github className="h-4 w-4" aria-hidden />
            04 — Open source
          </p>
          <hr className="my-[2vw] border-none border-t border-white/40" />
          <div>
            <h2 className="text-[clamp(3rem,12vw,10rem)] font-bold leading-[0.85] uppercase tracking-tight">
              Contribute
              <br />
              &amp;
              <br />
              Grow
            </h2>
          </div>
          <hr className="my-[2vw] border-none border-t border-white/40" />
          <p className="max-w-[50ch] text-[clamp(1rem,2.5vw,1.35rem)] leading-relaxed">
            Hacktoberfest 2025 and GirlScript Summer of Code — merged PRs, code reviews, and
            collaboration across global repos.
          </p>
          <hr className="my-[2vw] border-none border-t border-white/40" />
          <div className="flex flex-wrap gap-[3vw]">
            <div className="min-w-[180px] flex-1">
              <p className="mb-2 text-sm font-bold uppercase tracking-wider">6+ PRs</p>
              <p className="text-[clamp(0.85rem,1.3vw,1.05rem)] leading-relaxed opacity-80">
                Meaningful contributions across web-focused open-source projects.
              </p>
            </div>
            <div className="min-w-[180px] flex-1">
              <p className="mb-2 text-sm font-bold uppercase tracking-wider">Internships</p>
              <p className="text-[clamp(0.85rem,1.3vw,1.05rem)] leading-relaxed opacity-80">
                SDE intern at Code Quotient — building scalable full-stack features onsite.
              </p>
            </div>
          </div>
        </FlowSection>

        <FlowSection
          aria-label="Contact"
          style={sectionStyle(UNSPLASH.contact, '#0A0A0A', '#F5F5F5')}
        >
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D4FF00]">
            <Rocket className="h-4 w-4" aria-hidden />
            05 — Let&apos;s connect
          </p>
          <hr className="my-[2vw] border-none border-t border-white/40" />
          <div>
            <h2 className="text-[clamp(3rem,12vw,10rem)] font-bold leading-[0.85] uppercase tracking-tight">
              Ready
              <br />
              To
              <br />
              Talk?
            </h2>
          </div>
          <hr className="my-[2vw] border-none border-t border-white/40" />
          <p className="mt-auto max-w-[50ch] text-[clamp(1rem,2.5vw,1.35rem)] leading-relaxed">
            Open to internships, collaborations, and interesting product ideas. Reach out anytime.
          </p>
          <a
            href="#contact"
            className="mt-6 inline-flex w-fit items-center gap-2 border border-[#D4FF00] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[#D4FF00] transition-colors hover:bg-[#D4FF00] hover:text-black"
          >
            Get in touch
          </a>
        </FlowSection>
      </FlowArt>
    </section>
  );
}
