import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Github, Linkedin } from "lucide-react";
import { personalInfo } from "../data";

const navLinks = [
  { name: "About", href: "#about" },
  { name: "Work", href: "#work" },
  { name: "Experience", href: "#experience" },
  { name: "Contact", href: "#contact" },
];

const socials = [
  { name: "GitHub", href: personalInfo.github, Icon: Github },
  { name: "LinkedIn", href: personalInfo.linkedin, Icon: Linkedin },
];

export function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <nav className="pointer-events-auto relative flex items-center gap-1 rounded-full border border-bone/15 bg-ink/70 p-1.5 backdrop-blur-md">
        <a href="#top" onClick={close} className="px-4 font-display text-lg uppercase tracking-tight">
          Aman<span className="text-electric">.</span>
        </a>

        <div className="hidden items-center md:flex">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-bone/70 transition-colors hover:bg-bone/10 hover:text-bone"
            >
              {link.name}
            </a>
          ))}
          {socials.map(({ name, href, Icon }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={name}
              className="rounded-full p-2 text-bone/70 transition-colors hover:bg-electric hover:text-bone"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label="Menu"
          className="rounded-full bg-bone/10 p-2 md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute right-0 top-full mt-2 w-56 rounded-3xl border border-bone/15 bg-ink p-3 md:hidden"
            >
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={close}
                  className="block rounded-full px-4 py-3 font-mono text-xs uppercase tracking-[0.18em] hover:bg-bone/10"
                >
                  {link.name}
                </a>
              ))}
              <div className="mt-2 flex gap-2 border-t border-bone/10 px-2 pt-3">
                {socials.map(({ name, href, Icon }) => (
                  <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name} className="p-2">
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
