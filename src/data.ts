export const personalInfo = {
  name: "Aman Kumar",
  role: "Full-Stack Developer",
  email: "amansaini21892@gmail.com",
  phone: "+91 9350910136",
  address: "718 House number, YamunaNagar, Haryana 135001",
  linkedin: "https://linkedin.com/in/aman-kumar-ak004",
  github: "https://github.com/AMANkumar0004",
};

export const education = {
  institution: "Seth Jai Parkash Mukand Lal Institute of Engineering and Technology",
  degree: "Bachelor of Technology in Computer Science",
  duration: "Sep. 2022 – Aug. 2026",
  location: "YamunaNagar, Haryana",
  coursework: ["Data Structures", "Algorithms Analysis", "Database Management", "Oops", "Computer Networks"],
};

export const projects = [
  {
    title: "DevStash",
    subtitle: "A knowledge hub for developers.",
    link: "https://www.devstash.cv/",
    repo: "https://github.com/BrainsPack-Aman/DevStash",
    image: "/devstash.png",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS"],
    date: "In development",
    details: [
      "Built one home for snippets, prompts, commands, notes, files and links, organized into collections.",
      "Added Smart fill, which suggests a type, title, description and tags for pasted text or links using rules and Groq AI.",
      "Implemented GitHub and email sign-in with Auth.js, email verification and rate limiting.",
      "Stored data in Neon PostgreSQL through Prisma, with private file uploads on Cloudinary."
    ]
  },
  {
    title: "Roast My Site",
    subtitle: "AI-powered roast and suggestions for any deployed URL.",
    link: "https://roastme-delta.vercel.app/",
    image: "/roastme.png",
    stack: ["React", "TypeScript", "Vercel"],
    date: "May 2026",
    details: [
      "Built a Vercel-hosted experience where users receive playful, AI-written roasts from their prompts or inputs.",
      "Implemented a responsive layout with loading and error handling around generative API calls.",
      "Configured production deployment with environment variables for secure API access."
    ]
  },
  {
    title: "ChatApp",
    subtitle: "Real-Time Chat Application",
    link: "https://chat-app-psi-teal.vercel.app/",
    image: "/chat-app.png",
    stack: ["MERN Stack", "Socket.io", "TypeScript", "JWT"],
    date: "April 2026",
    details: [
      "Built a full-stack real-time chat application supporting one-on-one and group conversations using Socket.io for bidirectional, event-driven communication.",
      "Implemented live online/last-seen status, message deletion, chat clearing, and browser notification sounds triggered only when the relevant chat is not in focus.",
      "Developed secure user authentication and authorization using JWT, with protected REST API routes built on Express.js.",
      "Managed conversation and message persistence with MongoDB."
    ]
  },
  {
    title: "SigmaGPT",
    subtitle: "AI Chatbot Web App",
    link: "https://sigma-gpt-wqqi.vercel.app/",
    image: "/sigma-gpt.png",
    stack: ["MERN Stack", "GeminiAI API"],
    date: "September 2025",
    details: [
      "Developed a ChatGPT-like AI chatbot using Google’s GeminiAI for natural language responses.",
      "Built a MERN-based architecture with Express backend and React frontend for real-time chat.",
      "Integrated MongoDB for thread-based conversation storage and API data handling.",
      "Optimized response latency and deployed the app on Vercel with secure environment setup."
    ]
  },
  {
    title: "WanderLust",
    subtitle: "Travel Listing Web Application",
    link: "https://wanderlust-wkeg.onrender.com/listings",
    image: "/wanderlust.png",
    stack: ["Node.js", "Express.js", "MongoDB", "Mongoose", "EJS"],
    date: "June 2025",
    details: [
      "Developed a full-stack travel web application supporting user-generated listings, image uploads, reviews, and bookings.",
      "Implemented MVC architectural pattern, separating data models, business logic, and view rendering.",
      "Integrated Cloudinary API for secure image storage and management.",
      "Developed secure user authentication and authorization using Passport.js.",
      "Utilized MongoDB Atlas for cloud-hosted, scalable database storage.",
      "Practiced environment variable management and RESTful route structuring in Express."
    ]
  }
];

export const experience = [
  {
    title: "BrainsPack LLP",
    role: "Full-Stack Developer Intern",
    date: "September 2026 - Present",
    location: "",
    details: [
      "Assisting on live projects across the full stack."
    ]
  },
  {
    title: "Code Quotient",
    role: "SDE Intern",
    date: "March 2026 - May 2026",
    location: "Onsite",
    details: [
      "Contributed to full-stack development using modern web technologies.",
      "Collaborated with the team to build and optimize scalable applications.",
      "Participated in code reviews and improved overall codebase quality."
    ]
  },
  {
    title: "Hacktoberfest 2025",
    role: "Open Source Contributor",
    date: "October 2025",
    location: "Remote",
    details: [
      "Participated in Hacktoberfest 2025 by contributing to various open-source repositories on GitHub.",
      "Successfully created and merged 6 meaningful pull requests across different projects focused on web development.",
      "Enhanced existing codebases by fixing bugs, improving documentation, and optimizing frontend components.",
      "Strengthened collaboration skills by engaging in issue discussions and following open-source contribution guidelines."
    ]
  },
  {
    title: "GirlScript Summer of Code 2025",
    role: "Open Source Contributor",
    date: "August 2025 - September 2025",
    location: "Remote",
    details: [
      "Contributed to multiple open-source repositories during the 2-month summer of code program.",
      "Collaborated with project maintainers and global contributors to enhance codebase features and documentation.",
      "Resolved issues, submitted pull requests, and actively engaged in peer code reviews.",
      "Gained hands-on experience in open-source development workflows, Git version control, and team collaboration."
    ]
  }
];

export type TimelineEntry = {
  kind: "study" | "open-source" | "work";
  year: string;
  title: string;
  role: string;
  date: string;
  location?: string;
  details: string[];
  chips?: string[];
};

/** Education and experience, oldest first, for the Experience timeline. */
export const timeline: TimelineEntry[] = [
  {
    kind: "study",
    year: "2022",
    title: "B.Tech in Computer Science",
    role: education.institution,
    date: education.duration,
    location: education.location,
    details: [],
    chips: education.coursework,
  },
  { kind: "open-source", year: "2025", ...experience[3] }, // GirlScript Summer of Code
  { kind: "open-source", year: "2025", ...experience[2] }, // Hacktoberfest
  { kind: "work", year: "2026", ...experience[1] }, // Code Quotient
  { kind: "work", year: "2026", ...experience[0] }, // BrainsPack LLP (current)
];

const ICONS = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons";

export type Skill = { label: string; icon: string; invert?: boolean };

export const skills: Record<"languages" | "tools", Skill[]> = {
  languages: [
    { label: "JavaScript", icon: `${ICONS}/javascript/javascript-original.svg` },
    { label: "TypeScript", icon: `${ICONS}/typescript/typescript-original.svg` },
    { label: "Java", icon: `${ICONS}/java/java-original.svg` },
    { label: "Python", icon: `${ICONS}/python/python-original.svg` },
    { label: "C++", icon: `${ICONS}/cplusplus/cplusplus-original.svg` },
    { label: "React", icon: `${ICONS}/react/react-original.svg` },
    { label: "Next.js", icon: `${ICONS}/nextjs/nextjs-original.svg`, invert: true },
    { label: "Node.js", icon: `${ICONS}/nodejs/nodejs-original.svg` },
    { label: "Express", icon: `${ICONS}/express/express-original.svg`, invert: true },
    { label: "Socket.io", icon: `${ICONS}/socketio/socketio-original.svg`, invert: true },
    { label: "Tailwind", icon: `${ICONS}/tailwindcss/tailwindcss-original.svg` },
    { label: "HTML5", icon: `${ICONS}/html5/html5-original.svg` },
    { label: "CSS3", icon: `${ICONS}/css3/css3-original.svg` },
  ],
  tools: [
    { label: "MongoDB", icon: `${ICONS}/mongodb/mongodb-original.svg` },
    { label: "PostgreSQL", icon: `${ICONS}/postgresql/postgresql-original.svg` },
    { label: "MySQL", icon: `${ICONS}/mysql/mysql-original.svg` },
    { label: "Redis", icon: `${ICONS}/redis/redis-original.svg` },
    { label: "Firebase", icon: `${ICONS}/firebase/firebase-original.svg` },
    // The unversioned icon address for AWS no longer resolves.
    { label: "AWS", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/amazonwebservices/amazonwebservices-original-wordmark.svg", invert: true },
    { label: "Docker", icon: `${ICONS}/docker/docker-original.svg` },
    { label: "Git", icon: `${ICONS}/git/git-original.svg` },
    { label: "GitHub", icon: `${ICONS}/github/github-original.svg`, invert: true },
    { label: "VS Code", icon: `${ICONS}/vscode/vscode-original.svg` },
    { label: "Figma", icon: `${ICONS}/figma/figma-original.svg` },
    { label: "Postman", icon: `${ICONS}/postman/postman-original.svg` },
  ],
};

export type CodingProfile = {
  title: string;
  subtitle: string;
  username: string;
  profileUrl: string;
  /** Optional direct preview URL (e.g. LeetCard SVG). If omitted, a page screenshot preview is used. */
  previewSrc?: string;
  /** Pixel size of the preview, so its space is reserved before it loads. */
  previewSize?: { width: number; height: number };
};

export const codingProfiles: CodingProfile[] = [
  {
    title: "LeetCode",
    subtitle: "Problems, ratings, and last 52 weeks submission heatmap (live via LeetCard).",
    username: "AmanKumar_2004",
    profileUrl: "https://leetcode.com/u/AmanKumar_2004/",
    previewSrc:
      "https://leetcard.jacoblin.cool/AmanKumar_2004?theme=dark&font=noto_sans&extension=heatmap",
    previewSize: { width: 500, height: 320 },
  },
  {
    title: "takeUforward",
    subtitle: "DSA progress, topics, and platform stats — preview from your saved profile screenshot.",
    username: "Aman93509",
    profileUrl: "https://takeuforward.org/profile/Aman93509",
    previewSrc: "/tuf-profile.png",
    previewSize: { width: 1912, height: 616 },
  },
  {
    title: "GitHub",
    subtitle: "Open-source work and the last year of contributions.",
    username: "AMANkumar0004",
    profileUrl: personalInfo.github,
    previewSrc: "https://ghchart.rshah.org/D4FF00/AMANkumar0004",
    previewSize: { width: 663, height: 104 },
  },
];
