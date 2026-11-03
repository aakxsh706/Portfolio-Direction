/**
 * Everything marked TODO is a placeholder: swap in real details before sharing the site.
 */
export const PROFILE = {
  name: "Aakash A",
  first: "Aakash",
  role: "B.Tech Artificial Intelligence & Data Science",
  short: "Developer · Designer · Editor",
  year: "Pre-final year",
  college: "Rajalakshmi Engineering College",
  email: "aakxsh706@gmail.com",
  location: "India",
  timeZone: "Asia/Kolkata",
};

export type Chapter = {
  id: string;
  index: number;
  number: string;
  nav: string;
  title: string;
  blurb: string;
};

export const CHAPTERS: Chapter[] = [
  { id: "story", index: 0, number: "00", nav: "Story", title: "The story", blurb: "It all started with a question." },
  { id: "about", index: 1, number: "01", nav: "About", title: "About me", blurb: "Developer, designer and editor, still a student." },
  { id: "projects", index: 2, number: "02", nav: "Projects", title: "Hackathons & projects", blurb: "Built under pressure, shipped with care." },
  { id: "web", index: 3, number: "03", nav: "Web", title: "Web · freelance", blurb: "Websites for real clients." },
  { id: "design", index: 4, number: "04", nav: "Design", title: "Graphic design", blurb: "Design that gets noticed." },
  { id: "video", index: 5, number: "05", nav: "Video", title: "Video editing", blurb: "Edits that keep people watching." },
  { id: "skills", index: 6, number: "06", nav: "Skills", title: "Skills", blurb: "The tools behind the work." },
  { id: "contact", index: 7, number: "07", nav: "Contact", title: "Contact", blurb: "Have something in mind? Let's make it." },
];

export const chapterById = (id: string) => CHAPTERS.find((c) => c.id === id)!;

/**
 * The opening film. Screen lines play on the old monitor; titles appear above
 * it; then the room jumps forward in time and the story ends inside a
 * modern desktop: an update dialog, then a flight through the digital world.
 */
export const STORY = {
  screen: [
    { tag: "It all started", text: "with a blank screen" },
    { tag: "And one question", text: "what can I make?" },
  ],
  titles: [
    { kicker: "And a curiosity about", text: "how things are made" },
    { kicker: "Years later", text: "the hobby became a craft" },
  ],
  /** captions over the flight through the digital world, after the desktop */
  inside: [
    { tag: "First", text: "code became websites" },
    { tag: "Then", text: "pixels became brands" },
    { tag: "Now", text: "frames became stories" },
  ],
  /** the closing title card, styled as a film credit */
  card: { kicker: "Written, designed and edited by", name: "Aakash", sub: "Now showing: my work" },
  os: {
    update: { path: "hello_world/update", label: "Installing", file: "skills_2026.pkg" },
  },
};

export const ABOUT = {
  kicker: "B.Tech AI & Data Science · Rajalakshmi Engineering College",
  headline: ["Hi, I'm Aakash —", "I build & design"],
  /** words wrapped in [brackets] are highlighted */
  intro: [
    "I’m Aakash A, a pre-final-year B.Tech student in Artificial Intelligence & Data Science at Rajalakshmi Engineering College. I combine engineering, design, and storytelling to turn ideas into useful products and engaging digital experiences.",
    "My work spans [AI projects], [full-stack development], [graphic design], and [video editing]. From building AI applications at hackathons to developing websites for clients, I care about how things work, look, and feel.",
    "Creativity shapes my approach—whether I’m designing brand visuals, editing videos that hold attention, or building intuitive interfaces. I focus on clear communication and details that make each experience better.",
    "I learn by building, collaborating, and taking on new challenges. I take ownership, welcome feedback, and enjoy bringing ideas from an early sketch to a finished product.",
  ],
  closer: "Different tools, one habit: make it work, then make it beautiful.",
  // TODO: your real numbers
  stats: [
    { value: "2+", label: "Years of B.Tech", sub: "Since 2024" },
    { value: "05", label: "Hackathons", sub: "3 wins · 2 finals" },
    { value: "10+", label: "Freelance clients", sub: "Web · design · video" },
    { value: "20+", label: "Projects shipped", sub: "Code to final cut" },
  ],
  /** film subtitles that cycle under the portrait */
  subtitles: ["Hi, I'm Aakash.", "I write the code.", "I design the look.", "I cut the film."],
  statement: ["I don't pick", "one craft —", "I make them", "work together"],
};

export type PlateKind = "network" | "scatter" | "vision" | "browser" | "chip" | "prompt" | "histogram" | "layers" | "loss";

export type Project = {
  slug: string;
  number: string;
  title: string;
  kind: "Hackathon" | "Project";
  /** a hackathon's outcome, shown as a badge */
  result?: string;
  stack: string;
  year: string;
  type: string;
  plate: PlateKind;
  summary: string;
  story: string[];
  facts: { label: string; value: string }[];
};

/** The record shown in the section intro. */
export const HACKATHONS = { total: 5, wins: 3, finals: 2 };

// TODO: the results are real; replace the names, stack, year and story with each hackathon's details.
const SAMPLE_STORY = [
  "Sample text. Describe the problem: who had it, and why it mattered to you.",
  "Then what you built, what you tried that didn't work, and what the result was. Numbers help.",
];
const SAMPLE_FACTS = [
  { label: "Role", value: "Your role" },
  { label: "Tools", value: "Python, …" },
  { label: "Result", value: "A number" },
];

export const PROJECTS: Project[] = [
  { slug: "hackathon-one", number: "01", title: "Hackathon One", kind: "Hackathon", result: "Winner", stack: "Sample build", year: "2026", type: "Machine learning", plate: "network", summary: "One sentence on the problem you solved and who it helps.", story: SAMPLE_STORY, facts: SAMPLE_FACTS },
  { slug: "hackathon-two", number: "02", title: "Hackathon Two", kind: "Hackathon", result: "Winner", stack: "Sample build", year: "2026", type: "Computer vision", plate: "vision", summary: "One sentence on the problem you solved and who it helps.", story: SAMPLE_STORY, facts: SAMPLE_FACTS },
  { slug: "hackathon-three", number: "03", title: "Hackathon Three", kind: "Hackathon", result: "Winner", stack: "Sample build", year: "2026", type: "Data analysis", plate: "scatter", summary: "One sentence on the problem you solved and who it helps.", story: SAMPLE_STORY, facts: SAMPLE_FACTS },
  { slug: "hackathon-four", number: "04", title: "Hackathon Four", kind: "Hackathon", result: "Finalist", stack: "Sample build", year: "2026", type: "Web app", plate: "browser", summary: "One sentence on the problem you solved and who it helps.", story: SAMPLE_STORY, facts: SAMPLE_FACTS },
  { slug: "hackathon-five", number: "05", title: "Hackathon Five", kind: "Hackathon", result: "Finalist", stack: "Sample build", year: "2026", type: "AI tool", plate: "chip", summary: "One sentence on the problem you solved and who it helps.", story: SAMPLE_STORY, facts: SAMPLE_FACTS },
];

/** Websites built for clients, with full-page screenshots in /public/work/web/. */
export type WebProject = { client: string; domain: string; type: string; year: string; stack: string; url: string; accent: string; image?: string };
export const WEB_WORK: WebProject[] = [
  { client: "Spatial Infrastructures", domain: "spatialinfra.com", type: "Office furniture & interiors", year: "2026", stack: "Next.js · Vercel", url: "https://www.spatialinfra.com/", accent: "#5d6f82", image: "/work/web/spatialinfra.webp" },
  { client: "Sri Ganeshar & Co", domain: "sriganeshar-co.com", type: "Wholesale food supply", year: "2026", stack: "Next.js · Vercel", url: "https://www.sriganeshar-co.com/", accent: "#5d6f82", image: "/work/web/sriganeshar.webp" },
  { client: "Dr. Belin's Dentistry", domain: "drbelinsdentistry.com", type: "Dental clinic", year: "2026", stack: "React · Vercel", url: "https://www.drbelinsdentistry.com/", accent: "#5d6f82", image: "/work/web/drbelins.webp" },
  { client: "SS Builders", domain: "ssbuilders18.com", type: "Construction & interiors", year: "2026", stack: "Next.js · Vercel", url: "https://www.ssbuilders18.com/", accent: "#5d6f82", image: "/work/web/ssbuilders.webp" },
];
export const WEB_SERVICES = ["Landing pages", "Business sites", "Portfolios", "E-commerce", "Redesigns", "Speed & SEO"];

/** Graphic design pieces, in /public/work/design/. Personal pieces are labelled as concept work. */
export type DesignCategory = "Poster" | "Advertisement";
export type DesignPiece = {
  title: string;
  /** who it was for, or what kind of personal piece it is */
  client: string;
  category: DesignCategory;
  image: string;
  width: number;
  height: number;
};
export const DESIGN_WORK: DesignPiece[] = [
  { title: "Cry For Me", client: "Music poster · concept", category: "Poster", image: "/work/design/weeknd.webp", width: 1260, height: 1400 },
  { title: "AirPods Pro", client: "Product ad · concept", category: "Advertisement", image: "/work/design/airpods.webp", width: 990, height: 1400 },
  { title: "Isai Puyal", client: "A. R. Rahman tribute · concept", category: "Poster", image: "/work/design/rahman.webp", width: 745, height: 1053 },
  { title: "Spirit of GS", client: "BMW Motorrad ad · concept", category: "Advertisement", image: "/work/design/bmw.webp", width: 990, height: 1400 },
  { title: "Men in Love", client: "Film poster · concept", category: "Poster", image: "/work/design/men.webp", width: 745, height: 1053 },
  { title: "Red Bull Racing", client: "Motorsport poster · concept", category: "Poster", image: "/work/design/f1.webp", width: 745, height: 1053 },
];

/** The UI/UX case study. */
export const FRESH_BASKET = {
  title: "Fresh Basket",
  summary: "A prototype for a sample grocery app, designed in Figma: the brand, the colour palette, every screen and the flow that connects them.",
  palette: ["#e3d5b4", "#c6d9a6", "#a4b57d", "#4c6a4c"],
  logo: { src: "/work/design/fresh-basket-logo.webp", width: 362, height: 364 },
  screens: { src: "/work/design/fresh-basket-screens.webp", width: 843, height: 1186 },
  flow: { src: "/work/design/fresh-basket-flow.webp", width: 625, height: 827 },
};

/** Video edits, hosted on YouTube. */
export type VideoEdit = { id: string; title: string; tag: string; summary: string; vertical: boolean; hue: number };
export const VIDEOS: VideoEdit[] = [
  {
    id: "SEXgMxCMpc4",
    title: "Fashion reel for club",
    tag: "Fashion · Editorial",
    summary: "A high-energy fashion reel capturing the energy and elegance of a club runway, combining dynamic cuts, mood lighting and rhythmic pacing to bring the collection to life.",
    vertical: false,
    hue: 210,
  },
  {
    id: "uYMLtgasgkg",
    title: "Brand ad reel",
    tag: "Commercial · Branding",
    summary: "A polished brand reel with clean transitions and precise colour work.",
    vertical: true,
    hue: 212,
  },
  {
    id: "rFrAAktHA58",
    title: "Cultural storytelling",
    tag: "Documentary · Culture",
    summary: "A cinematic short about cultural moments and human emotion.",
    vertical: true,
    hue: 208,
  },
];
export const INSTAGRAM = { handle: "@a2kash.7", href: "https://instagram.com/a2kash.7" };

/** Tools, grouped by craft. TODO: trim or add to match what you really use. */
export const SKILLS: { title: string; note: string; tools: string[] }[] = [
  { title: "AI & data", note: "Models, analysis, the hackathon work", tools: ["Python", "PyTorch", "scikit-learn", "Pandas", "NumPy", "OpenCV", "SQL"] },
  { title: "Web", note: "Client sites and product builds", tools: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP", "Three.js", "Node.js"] },
  { title: "Design", note: "UI/UX, branding, visual storytelling", tools: ["Figma", "Canva", "Affinity Designer", "Adobe Photoshop", "UI/UX", "Branding", "Layout"] },
  { title: "Video", note: "Cinematic stories and brand reels", tools: ["Cinematic editing", "Colour grading", "Storytelling", "AI video", "Motion graphics", "Brand reels"] },
];

/** What a visitor can ask for in the contact brief. */
export const NEEDS = ["Website", "Graphic design", "Video edit", "AI project", "Internship"];

export const LINKS = [
  { label: "Email", detail: "aakxsh706@gmail.com", href: "mailto:aakxsh706@gmail.com" },
  { label: "GitHub", detail: "github.com/aakxsh706", href: "https://github.com/aakxsh706?tab=repositories" },
  { label: "Instagram", detail: INSTAGRAM.handle, href: INSTAGRAM.href },
  { label: "Phone", detail: "+91 97898 30857", href: "tel:+919789830857" },
];

/** End credits in the footer. */
export const CREDITS: [string, string][] = [
  ["Directed by", "Aakash A"],
  ["Starring", "Code · design · video"],
  ["Now booking", "Freelance & internships"],
];

/** Hidden bits the visitor can discover along the way. */
export const FRAGMENTS = [
  { id: "dune", where: "About", hint: "Tucked beside the introduction" },
  { id: "plate", where: "Projects", hint: "Left behind after the last project" },
  { id: "well", where: "Design", hint: "Hidden in the design grid" },
  { id: "ink", where: "Video", hint: "On the editing timeline" },
] as const;

export type FragmentId = (typeof FRAGMENTS)[number]["id"];
