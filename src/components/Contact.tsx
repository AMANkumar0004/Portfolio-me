import { useRef, useState, type PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { Check, Github, Linkedin, Mail } from "lucide-react";
import { personalInfo } from "../data";
import { RevealText } from "./ui/RevealText";

const links = [
  { name: "GitHub", href: personalInfo.github, Icon: Github },
  { name: "LinkedIn", href: personalInfo.linkedin, Icon: Linkedin },
];

/** Leans toward the pointer; a click copies the address (or opens the mail app if copying fails). */
function EmailButton() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });

  const lean = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = ref.current!.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.35);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.35);
  };
  const rest = () => {
    x.set(0);
    y.set(0);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${personalInfo.email}`;
    }
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={copy}
      onPointerMove={lean}
      onPointerLeave={rest}
      style={{ x, y }}
      whileTap={{ scale: 0.96 }}
      className="flex items-center gap-3 rounded-full bg-ink px-7 py-4 text-sm font-bold text-bone"
    >
      {copied ? <Check className="h-5 w-5 text-electric" /> : <Mail className="h-5 w-5" />}
      <span aria-live="polite">{copied ? "Copied to clipboard" : personalInfo.email}</span>
    </motion.button>
  );
}

export function Contact() {
  return (
    <section
      id="contact"
      className="relative z-20 overflow-hidden rounded-t-[2.5rem] bg-electric px-5 pt-36 pb-8 text-bone md:min-h-[100svh] md:rounded-t-[4rem] md:px-10"
    >
      <div className="relative mx-auto flex max-w-6xl flex-col md:min-h-[calc(100svh-11rem)]">
        <div className="mt-0 md:mt-8">
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em]">Contact</p>
          <RevealText
            text="Let's build."
            className="font-display text-[20vw] uppercase leading-[0.82] tracking-[-0.04em] md:text-[14vw] [&>span]:block"
          />
          <p className="mt-8 max-w-md text-lg font-medium">
            Open to new projects, collaborations and opportunities. Send me a note.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <EmailButton />
            {links.map(({ name, href, Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-full border border-ink px-7 py-4 text-sm font-bold transition-colors hover:bg-ink hover:text-bone"
              >
                <Icon className="h-5 w-5" /> {name}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-24 flex flex-wrap justify-between gap-3 border-t border-ink/25 pt-6 font-mono text-[11px] uppercase tracking-[0.15em] md:mt-auto">
          <span>
            © {new Date().getFullYear()} {personalInfo.name}
          </span>
          <a href="#top" className="underline underline-offset-4">
            Back to top
          </a>
        </div>
      </div>
    </section>
  );
}
