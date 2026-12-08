// ─────────────────────────────────────────────────────────────
//  Portfolio content — highlights only.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Muhammed Mishab P",
  first: "Mishab",
  initials: "MM",
  role: "Backend Developer",
  location: "Kannur, Kerala, India",
  timezone: "IST · UTC+5:30",
  email: "mishabpmuhammed62@gmail.com",
  phone: "+91 85908 49346",
  available: true,
  availability: "Open to backend & full-stack roles",
  headlineLead: "I build backends",
  headlineAccent: "that stay fast",
  headlineTail: "under real load.",
  intro:
    "Backend and full-stack developer working in Node.js, NestJS and PostgreSQL — clean APIs, sound data models, and the milliseconds nobody sees.",
  about: [
    "I build backend services for a university admission portal — REST APIs, relational models, Redis caching that cut response times by 45%, and BullMQ queues for work that shouldn't block a request.",
    "Before that: client requirements, database design and API integration. I like systems that stay predictable when traffic doesn't.",
  ],
  stats: [
    { value: "45%", label: "API latency reduced with Redis caching" },
    { value: "3", label: "Platforms built and deployed" },
    { value: "NASA", label: "Space Apps Challenge global nominee" },
  ],
  socials: [
    { label: "GitHub", href: "https://github.com/mishab339" },
    { label: "LinkedIn", href: "https://linkedin.com/in/muhammed-mishab-p" },
    { label: "Email", href: "mailto:mishabpmuhammed62@gmail.com" },
  ],
};

export type SkillGroup = {
  title: string;
  caption: string;
  skills: string[];
};

export const skillGroups: SkillGroup[] = [
  {
    title: "Backend & APIs",
    caption: "Services, contracts and the layers between them.",
    skills: ["Node.js", "NestJS", "Express.js", "REST APIs", "JWT / OAuth2", "Zod & Joi"],
  },
  {
    title: "Data & Async",
    caption: "Storage, caching and work that happens off the request.",
    skills: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "TypeORM", "BullMQ"],
  },
  {
    title: "Languages & Tools",
    caption: "The languages I write and how the code ships.",
    skills: ["TypeScript", "JavaScript (ES6+)", "SQL", "Python", "Git", "Swagger / Postman"],
  },
];

export type Project = {
  title: string;
  subtitle: string;
  year: string;
  blurb: string;
  metric: string;
  tags: string[];
  href: string;
  art: [string, string];
  glyph: string;
};

export const projects: Project[] = [
  {
    title: "SmartBin",
    subtitle: "Smart recycling system",
    year: "2026",
    blurb:
      "An IoT bin that identifies plastic bottles with a YOLOv8 model on an ESP32-CAM, opens its own lid, and rewards recyclers through a QR-based system — machine learning, hardware and backend APIs in one loop.",
    metric: "YOLOv8 · ESP32-CAM",
    tags: ["Python", "YOLOv8", "Node.js", "IoT"],
    href: "https://github.com/mishab339",
    art: ["#1d8f5b", "#08251a"],
    glyph: "SB",
  },
  {
    title: "Ente Mahe",
    subtitle: "Merchant directory",
    year: "2026",
    blurb:
      "A merchant and service directory with JWT access and refresh tokens, OTP-based verification, and a Multer + Sharp pipeline that validates, resizes and compresses every upload.",
    metric: "JWT + OTP auth",
    tags: ["Node.js", "Express", "MySQL", "Multer"],
    href: "https://github.com/mishab339",
    art: ["#8f1f27", "#280a0d"],
    glyph: "EM",
  },
  {
    title: "MealPulse",
    subtitle: "Food ordering platform",
    year: "2026",
    blurb:
      "A full-stack ordering platform with separate customer and admin apps, Stripe Checkout, and a dashboard for products, pricing, images and orders — deployed on Vercel and Render.",
    metric: "Stripe · live",
    tags: ["React", "MongoDB", "Stripe", "Node.js"],
    href: "https://github.com/mishab339",
    art: ["#2bb673", "#5c161a"],
    glyph: "MP",
  },
];

export type Job = {
  role: string;
  company: string;
  period: string;
  place: string;
  points: string[];
  stack: string[];
  current?: boolean;
};

export const experience: Job[] = [
  {
    role: "Backend Developer",
    company: "AL TEZZAI LLP",
    period: "Jul 2026 — Present",
    place: "On-site",
    current: true,
    points: [
      "Build backend services for a University Admission Portal with NestJS, Node.js and PostgreSQL.",
      "Introduced Redis caching that cut API response latency by 45%, and moved heavy work onto BullMQ queues.",
    ],
    stack: ["NestJS", "PostgreSQL", "Redis", "BullMQ"],
  },
  {
    role: "Backend Developer Intern",
    company: "AL TEZZAI LLP",
    period: "Jan 2026 — May 2026",
    place: "On-site",
    points: [
      "Turned client requirements into technical specs and database designs, then built the REST APIs behind them.",
      "Handled PostgreSQL and MySQL operations and integrated Nodemailer for automated email notifications.",
    ],
    stack: ["Node.js", "Express", "MySQL", "Nodemailer"],
  },
];

export type Education = {
  degree: string;
  school: string;
  period: string;
  place: string;
};

export const education: Education[] = [
  {
    degree: "Master of Computer Applications (MCA)",
    school: "Kannur University",
    period: "2024 — 2026",
    place: "Kannur, Kerala",
  },
  {
    degree: "B.Sc. Physics",
    school: "Sullamussalam Science College",
    period: "2020 — 2023",
    place: "Areekode, Kerala",
  },
];

export type Credential = {
  title: string;
  issuer: string;
  note: string;
  badge: string;
  tone: "green" | "red";
};

export const credentials: Credential[] = [
  {
    title: "NASA Space Apps Challenge",
    issuer: "NASA · International hackathon",
    note: "Globally nominated for a software solution built during the challenge.",
    badge: "Global nominee",
    tone: "red",
  },
  {
    title: "OCI AI Foundations",
    issuer: "Oracle Cloud Infrastructure",
    note: "Certified in AI and ML fundamentals, generative AI and LLMs.",
    badge: "Certified",
    tone: "green",
  },
];

export const marquee = [
  "Node.js",
  "NestJS",
  "TypeScript",
  "PostgreSQL",
  "Redis",
  "BullMQ",
  "MongoDB",
  "REST APIs",
];
