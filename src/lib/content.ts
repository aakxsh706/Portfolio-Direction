/**
 * Everything marked TODO is a placeholder: swap in real details before sharing the site.
 */
export const PROFILE = {
  name: "Aakash A",
  first: "Aakash",
  role: "B.Tech Artificial Intelligence & Data Science",
  short: "AI & Data Science",
  year: "Pre-final year",
  college: "Your college", // TODO
  email: "you@example.com", // TODO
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
  { id: "about", index: 1, number: "01", nav: "About", title: "About me", blurb: "Curious first, technical second." },
  { id: "numbers", index: 2, number: "02", nav: "Numbers", title: "In numbers", blurb: "Small numbers, honestly counted." },
  { id: "work", index: 3, number: "03", nav: "Work", title: "Selected work", blurb: "Five projects, five training runs." },
  { id: "approach", index: 4, number: "04", nav: "Approach", title: "How I work", blurb: "Input a question, output something that runs." },
  { id: "contact", index: 5, number: "05", nav: "Contact", title: "Contact", blurb: "The program ends here. A connection begins." },
];

/**
 * The opening film. Screen lines play on the old monitor; titles appear above
 * it; then the room jumps forward in time and the story ends inside a
 * modern desktop: an update dialog, then a flight through the digital world.
 */
export const STORY = {
  screen: [
    { tag: "It all started", text: "with a question" },
    { tag: "A simple one", text: "how does a machine learn?" },
  ],
  titles: [
    { kicker: "And a curiosity about", text: "machines that learn" },
    { kicker: "Years later", text: "the tools caught up" },
  ],
  /** captions over the flight through the digital world, after the desktop */
  inside: [
    { tag: "First", text: "data became patterns" },
    { tag: "Then", text: "patterns became models" },
    { tag: "Now", text: "models become things people use" },
  ],
  os: {
    update: { path: "hello_ai/update", label: "Installing", file: "curiosity_v2.exe" },
  },
};

export const ABOUT = {
  kicker: "AI & data science student · India",
  headline: ["Hi,", "I'm Aakash —", "AI builder"],
  /** words wrapped in [brackets] are highlighted */
  intro:
    "I build [machine learning models], [data pipelines], [computer vision] and the [web apps] around them. Not demos for show — systems that answer real questions.",
  stats: [
    { value: "2+", label: "Years of B.Tech", sub: "Since 2024" },
    { value: "05", label: "Projects shipped", sub: "And counting" }, // TODO
  ],
  statement: ["Not models", "for show —", "AI that", "works"],
};

// TODO: replace with your real numbers.
export const NUMBERS = [
  { value: "05", label: "Projects" },
  { value: "12", label: "Models trained" },
  { value: "03", label: "Hackathons" },
  { value: "08", label: "Certifications" },
  { value: "1k+", label: "Hours of code" },
  { value: "40+", label: "Papers read" },
];

export type PlateKind = "network" | "scatter" | "vision" | "browser" | "chip" | "prompt" | "histogram" | "layers" | "loss";

export type Project = {
  slug: string;
  number: string;
  title: string;
  stack: string;
  year: string;
  type: string;
  plate: PlateKind;
  summary: string;
  story: string[];
  facts: { label: string; value: string }[];
};

// TODO: replace these five samples with your real projects (title, stack, year, story, links).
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
  { slug: "project-one", number: "01", title: "Project One", stack: "Sample project", year: "2026", type: "Machine learning", plate: "network", summary: "One sentence on what it does and who it is for.", story: SAMPLE_STORY, facts: SAMPLE_FACTS },
  { slug: "project-two", number: "02", title: "Project Two", stack: "Sample project", year: "2026", type: "Data analysis", plate: "scatter", summary: "One sentence on what it does and who it is for.", story: SAMPLE_STORY, facts: SAMPLE_FACTS },
  { slug: "project-three", number: "03", title: "Project Three", stack: "Sample project", year: "2025", type: "Computer vision", plate: "vision", summary: "One sentence on what it does and who it is for.", story: SAMPLE_STORY, facts: SAMPLE_FACTS },
  { slug: "project-four", number: "04", title: "Project Four", stack: "Sample project", year: "2025", type: "Web app", plate: "browser", summary: "One sentence on what it does and who it is for.", story: SAMPLE_STORY, facts: SAMPLE_FACTS },
  { slug: "project-five", number: "05", title: "Project Five", stack: "Sample project", year: "2025", type: "Hackathon", plate: "chip", summary: "One sentence on what it does and who it is for.", story: SAMPLE_STORY, facts: SAMPLE_FACTS },
];

export const PRINCIPLES: { number: string; title: string; plate: PlateKind; text: string }[] = [
  {
    number: "01",
    title: "Ask",
    plate: "prompt",
    text: "I start with the question, not the model. Who is this for, what do they need to know, and what would a good answer look like?",
  },
  {
    number: "02",
    title: "Explore",
    plate: "histogram",
    text: "Then I look hard at the data before touching it: what's missing, what's skewed, what surprises me.",
  },
  {
    number: "03",
    title: "Build",
    plate: "layers",
    text: "I build the simplest thing that works, measure it honestly, and only then make it clever.",
  },
  {
    number: "04",
    title: "Keep learning",
    plate: "loss",
    text: "Every project leaves something I didn't know yet. That's the part I go after next.",
  },
];

// TODO: add internships, hackathons, certifications and awards with their real years.
export const TIMELINE = [
  { year: "2024", text: "Started B.Tech in Artificial Intelligence & Data Science." },
  { year: "20XX", text: "Placeholder: first project, course or certification." },
  { year: "20XX", text: "Placeholder: hackathon, competition or club." },
  { year: "20XX", text: "Placeholder: internship or research work." },
  { year: "2026", text: "Pre-final year. Building this portfolio." },
  { year: "2028", text: "Expected graduation." },
];

// TODO: point these at your real profiles and résumé.
export const LINKS = [
  { label: "Email", detail: "you@example.com", href: "mailto:you@example.com" },
  { label: "GitHub", detail: "github.com/your-handle", href: "https://github.com/" },
  { label: "LinkedIn", detail: "linkedin.com/in/your-handle", href: "https://www.linkedin.com/" },
  { label: "Résumé", detail: "PDF, one page", href: "#" },
];

/** End credits in the footer. TODO: swap in your real tools and college. */
export const CREDITS: [string, string][] = [
  ["Directed by", "Aakash A"],
  ["Starring", "Python · PyTorch · TypeScript"],
  ["Produced at", "Your college"],
  ["Filmed in", "India"],
];

/** Hidden bits the visitor can discover along the way. */
export const FRAGMENTS = [
  { id: "gate", where: "Story", hint: "Under the old monitor" },
  { id: "dune", where: "About", hint: "Tucked beside the introduction" },
  { id: "well", where: "Numbers", hint: "Between the numbers" },
  { id: "plate", where: "Work", hint: "Left behind after the last project" },
  { id: "ink", where: "Approach", hint: "At the end of the timeline" },
] as const;

export type FragmentId = (typeof FRAGMENTS)[number]["id"];
