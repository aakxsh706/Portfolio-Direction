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
  { id: "experience", index: 3, number: "03", nav: "Experience", title: "Experience", blurb: "Learning on the job, one milestone at a time." },
  { id: "web", index: 4, number: "04", nav: "Web", title: "Web · freelance", blurb: "Websites for real clients." },
  { id: "design", index: 5, number: "05", nav: "Design", title: "Graphic design", blurb: "Design that gets noticed." },
  { id: "video", index: 6, number: "06", nav: "Video", title: "Video editing", blurb: "Edits that keep people watching." },
  { id: "services", index: 7, number: "07", nav: "Services", title: "Services", blurb: "What I can do for your business." },
  { id: "skills", index: 8, number: "08", nav: "Skills", title: "Skills", blurb: "The tools behind the work." },
  { id: "contact", index: 9, number: "09", nav: "Contact", title: "Contact", blurb: "Have something in mind? Let's make it." },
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
    { value: "07", label: "Hackathons", sub: "3 wins · 2 finals" },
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
  link?: { label: string; href: string };
  /** a real view of the project; without one, the plate illustration is shown */
  /** `still` keeps a second image that's a screenshot from drifting, so none of its text gets cropped */
  /** `more` adds further slides after the second, in order */
  cover?: {
    src: string;
    alt: string;
    position?: string;
    second?: { src: string; alt: string; still?: boolean; position?: string };
    more?: { src: string; alt: string; still?: boolean; position?: string }[];
  };
};

/** The record shown in the section intro. */
export const HACKATHONS = { total: 7, wins: 3, finals: 2 };


export const PROJECTS: Project[] = [
  {
    slug: "echosense-ai",
    number: "01",
    title: "EchoSense AI",
    kind: "Hackathon",
    result: "Winner",
    stack: "Django · React · Python",
    year: "2026",
    type: "Health AI",
    plate: "network",
    summary: "An AI-assisted tinnitus assessment and rehabilitation platform. We won the SmartAbility hackathon with it, and we're now working on a project for NIEPMD.",
    story: [
      "Tinnitus is subjective, so in practice it usually gets assessed by questionnaire and treated with a preset. We wanted to measure it properly, using nothing more than a browser and headphones.",
      "EchoSense runs adaptive hearing tests in the browser, predicts how a patient's tinnitus may progress while showing the clinician what drove each prediction, and generates personalised sound therapy with its spectrum checked before it reaches the patient. It also has a 3D ear model, a patient assistant, doctor consultations and a clinician console, in English, Hindi and Tamil.",
      "It's still a prototype: the prediction models are trained on simulated patient data, and it isn't a medical device.",
    ],
    facts: [
      { label: "My role", value: "Project lead" },
      { label: "Result", value: "Winner" },
      { label: "Now with", value: "NIEPMD" },
    ],
    link: { label: "See the code on GitHub", href: "https://github.com/aakxsh706/Tinnus-Version2" },
    cover: {
      src: "/work/projects/echosense-app.webp",
      alt: "EchoSense's patient overview screen, showing a demo patient's tinnitus assessment",
      second: { src: "/work/projects/echosense-team.webp", alt: "Black and white photo of the team gathered around a laptop at the hackathon" },
    },
  },
  {
    slug: "kutty-koncepts",
    number: "02",
    title: "Kutty Koncepts",
    kind: "Hackathon",
    result: "Winner",
    // TODO: add what we built and the tech once the details are in
    stack: "Top 20 of 100+",
    year: "2026",
    type: "Generative AI",
    plate: "vision",
    summary: "An AI hackathon in Generative AI. I was one of 20 selected from over 100 participants, which led to a five-month paid internship on a college project.",
    story: [
      "Kutty Koncepts was an AI hackathon held on 6 June 2026, with Generative AI as its domain.",
      "Over 100 people took part, and 20 were selected. I was one of them.",
      "That selection led to a five-month paid internship, working on a project for the college.",
    ],
    facts: [
      { label: "Domain", value: "Generative AI" },
      { label: "Selected", value: "Top 20 of 100+" },
      { label: "Then", value: "5-month paid internship" },
    ],
    cover: {
      src: "/work/projects/kutty-koncepts.webp",
      alt: "Black and white photo of Aakash receiving his selection letter on stage at the Kutty Koncepts AI Hackathon, 6 June 2026, with faculty on either side",
      position: "object-[53%_center]",
    },
  },
  {
    slug: "sih-internal-round",
    number: "03",
    title: "SIH Internal Round",
    kind: "Hackathon",
    result: "Winner",
    stack: "Smart India Hackathon",
    year: "2026",
    type: "Internal round",
    plate: "scatter",
    summary: "We won the internal round of the Smart India Hackathon (SIH).",
    // the summary says it all; no longer story to repeat it
    story: [],
    facts: [
      { label: "Event", value: "Smart India Hackathon" },
      { label: "Round", value: "Internal round" },
      { label: "Result", value: "Winner" },
    ],
    cover: {
      src: "/work/projects/oceanguard.webp",
      alt: "Screenshot of the dashboard our team built for the SIH internal round",
      position: "object-left-top",
      second: { src: "/work/projects/oceanguard-team.webp", alt: "Black and white photo of the team at the SIH internal hackathon, giving a thumbs-up around their laptops", position: "object-[50%_26%]" },
    },
  },
  {
    slug: "sevps",
    number: "04",
    title: "SEVPS",
    kind: "Hackathon",
    result: "Finalist",
    // TODO: add my role on the team once confirmed
    stack: "Django · React · Python",
    year: "2026",
    type: "Traffic AI",
    plate: "browser",
    summary: "Smart Emergency Vehicle Priority System: an AI traffic platform that clears a path for ambulances, fire engines and police, and sends each patient to the right hospital rather than the nearest one.",
    story: [
      "Emergency vehicles lose minutes in traffic. SEVPS predicts an ambulance's route, holds traffic signals green ahead of it, warns drivers in its way, and recommends the hospital that can actually treat the patient. All six layers work end to end: vehicle tracking, an AI traffic engine, signal control, driver alerts, hospital recommendation and siren priority, with no IoT hardware needed to start.",
      "Routing asks which road will be fastest at the moment the ambulance gets there, not which is shortest, using a congestion forecast for each road. A higher-priority vehicle gets a green corridor, so its route can differ from a routine transfer's.",
      "Safety came first. A signal hold is capped, only one vehicle can hold a junction, and a background sweep releases any hold that runs too long, because a light stuck green is more dangerous than one that reverts early. Hospitals that can't treat the patient are ruled out before distance is even considered.",
      "It's a tested prototype rather than a live system: signal control and the camera module have only run against simulated controllers and cameras, on a synthetic road network.",
    ],
    facts: [
      { label: "Result", value: "Finalist" },
      { label: "Layers", value: "6, end to end" },
      { label: "Tests", value: "181" },
    ],
    link: { label: "See the code on GitHub", href: "https://github.com/Andryandurai/Smart-Emergency-Vehicle-Priority-System" },
    cover: {
      src: "/work/projects/sevps.webp",
      alt: "The SEVPS dashboard: a three-junction green corridor simulation with hospitals, adaptive signals and an emergency vehicle dispatcher",
      position: "object-left-top",
    },
  },
  {
    slug: "gramsentinel",
    number: "05",
    title: "GramSentinel",
    kind: "Hackathon",
    result: "Finalist",
    stack: "Django · React · Python",
    year: "2026",
    type: "Rural health AI",
    plate: "network",
    summary: "A rural healthcare early-warning platform: fourteen AI agents read patient visits and village signals, spot outbreaks forming, and hand every alert to a health officer to decide. Finalist at VIT Chennai.",
    story: [
      "In rural areas an outbreak shows up in scattered places before anyone connects them: more fever cases at the health centre, a run on medicine at the pharmacy, children missing school. GramSentinel brings those signals together so a district health officer sees the pattern early. It made the finals at VIT Chennai, in the Health & Well-Being track.",
      "Fourteen agents work in two layers. Five read individual patient visits: they structure the entry, map the symptoms, set a risk level and suggest a referral. Eight watch the community: health workers, the health centre, pharmacies, schools, weather and lab results, each judged only against its own normal level, so when several rise together the agreement means something.",
      "A cross-level agent then checks whether the two layers agree in the same place and week. It can lower confidence as well as raise it. Before anyone sees an alert, a fixed safety engine with no AI in it decides to pass, downgrade or block it.",
      "Privacy and people stay in charge: individual records never enter community tracking, only counts cross over. The system never diagnoses anyone; every alert is a request for a health officer's judgement. It runs in English, Tamil and Hindi, and all the demo data is synthetic.",
    ],
    facts: [
      { label: "Result", value: "Finalist · VIT Chennai" },
      { label: "Agents", value: "14, in two layers" },
      { label: "Languages", value: "English · Tamil · Hindi" },
    ],
    link: { label: "See the code on GitHub", href: "https://github.com/Andryandurai/GramSentinel" },
    cover: {
      src: "/work/projects/gramsentinel.webp",
      alt: "GramSentinel's health officer dashboard: active alerts, villages monitored, and community-reported illness signals charted over six weeks",
      position: "object-left-top",
      second: {
        src: "/work/projects/gramsentinel-team.webp",
        alt: "Black and white photo of the team building GramSentinel at VIT Chennai, laptops open around a tablet showing the system's technical architecture",
        // anchored left so Aakash, at the left edge, stays in frame
        position: "object-[12%_50%]",
      },
      more: [
        {
          src: "/work/projects/gramsentinel-focus.webp",
          alt: "Black and white photo of Aakash coding on a laptop in the hackathon hall at VIT Chennai",
          position: "object-[50%_40%]",
        },
        {
          src: "/work/projects/gramsentinel-alert.webp",
          alt: "A GramSentinel alert explaining why it fired: five sources above their baseline, weather as context, a cross-level check, and the safety engine's pass",
          still: true,
          position: "object-left-top",
        },
      ],
    },
  },
  {
    slug: "onboard",
    number: "06",
    title: "OnBoard",
    kind: "Hackathon",
    result: "Participant",
    stack: "ASU International Hackathon",
    year: "",
    type: "Career AI",
    plate: "layers",
    // kept brief on purpose: the idea isn't patented yet, so how it works stays private
    summary: "An AI-powered career platform, built for the international hackathon by ASU. The details are under wraps for now.",
    story: [],
    facts: [
      { label: "Event", value: "International hackathon" },
      { label: "Host", value: "ASU" },
      { label: "Result", value: "Participated" },
    ],
    cover: {
      src: "/work/projects/onboard-dashboard.webp",
      alt: "A screen from OnBoard",
      second: { src: "/work/projects/onboard-skills.webp", alt: "Another screen from OnBoard", still: true },
    },
  },
];

/** Websites built for clients, with full-page screenshots in /public/work/web/. */
/** Work experience, oldest first, so the timeline reads forward. `end: null` means it is still running. */
export type Internship = { org: string; role: string; kind: string; start: string; end: string | null; summary: string };
export const INTERNSHIPS: Internship[] = [
  {
    org: "Spatial Infrastructure",
    role: "Intern",
    kind: "Internship",
    start: "Feb 2026",
    end: "Mar 2026",
    summary: "An internship at Spatial Infrastructure.", // TODO: add what you worked on
  },
  {
    org: "CodeFluxz",
    role: "Editor",
    kind: "Part-time",
    start: "Mar 2026",
    end: "May 2026",
    summary: "Part-time editing work for CodeFluxz.", // TODO: add what you edited
  },
  {
    org: "Generative AI",
    role: "AI intern", // TODO: confirm role title
    kind: "College project",
    start: "Jun 2026",
    end: "Oct 2026",
    summary: "A college internship building with generative AI.", // TODO: add details
  },
  {
    org: "NIEPMD",
    role: "Intern", // TODO: confirm role title
    kind: "Internship",
    start: "2026", // TODO: confirm start month
    end: null,
    summary: "Currently underway. Details coming soon.", // TODO: add details
  },
  {
    org: "EduEngine",
    role: "Developer",
    kind: "Development",
    start: "2026", // TODO: confirm start month
    end: null,
    summary: "Development work at EduEngine, currently underway.", // TODO: add details
  },
  {
    org: "Spatial Infrastructure",
    role: "CTO",
    kind: "Leadership",
    start: "Oct 2026",
    end: null,
    summary: "Back at Spatial Infrastructure, now as Chief Technology Officer, leading the technology side of the company.", // TODO: add what you're building or leading
  },
];

export type WebProject = { client: string; domain: string; type: string; year: string; stack: string; url: string; accent: string; image?: string; objective: string; contribution: string };
export const WEB_WORK: WebProject[] = [
  { client: "Spatial Infrastructures", domain: "spatialinfra.com", type: "Office furniture & interiors", year: "2026", stack: "Next.js · Vercel", url: "https://www.spatialinfra.com/", accent: "#5d6f82", image: "/work/web/spatialinfra.webp", objective: "Present office furniture and interior fit-outs, and bring in quote requests.", contribution: "Design and development" },
  { client: "Sri Ganeshar & Co", domain: "sriganeshar-co.com", type: "Wholesale food supply", year: "2026", stack: "Next.js · Vercel", url: "https://www.sriganeshar-co.com/", accent: "#5d6f82", image: "/work/web/sriganeshar.webp", objective: "Show the product range and take wholesale and bulk supply enquiries.", contribution: "Design and development" },
  { client: "Dr. Belin's Dentistry", domain: "drbelinsdentistry.com", type: "Dental clinic", year: "2026", stack: "React · Vercel", url: "https://www.drbelinsdentistry.com/", accent: "#5d6f82", image: "/work/web/drbelins.webp", objective: "Explain the treatments, introduce the dentist and make appointments easy to book.", contribution: "Design and development" },
  { client: "SS Builders", domain: "ssbuilders18.com", type: "Construction & interiors", year: "2026", stack: "Next.js · Vercel", url: "https://www.ssbuilders18.com/", accent: "#5d6f82", image: "/work/web/ssbuilders.webp", objective: "Show construction and interior projects, and earn the trust of future home owners.", contribution: "Design and development" },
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

/** The branding case study: a logo pitch for an engineering firm. */
export const MAUX_INDIA = {
  title: "Maux India",
  tagline: "Engineered to perform",
  label: "Branding · logo design · client pitch",
  year: "2026",
  summary:
    "A logo built on the letter M. The outer pillars are a building's structural columns, standing for stability and strength; the lines inside are its piping, the engineered systems that tie a structure together.",
  palette: [
    { name: "Primary red", hex: "#FF1E1E" },
    { name: "Deep red", hex: "#B80D0D" },
    { name: "Matte black", hex: "#0D0D0D" },
    { name: "Soft white", hex: "#F5F5F5" },
  ],
  type: "Poppins · Light, Medium, Semi Bold",
  cover: { src: "/work/design/maux-cover.webp", width: 1600, height: 899 },
  dark: { src: "/work/design/maux-logo-dark.webp", width: 1000, height: 1301 },
  light: { src: "/work/design/maux-logo-light.webp", width: 1000, height: 1215 },
  system: { src: "/work/design/maux-system.webp", width: 2000, height: 1117 },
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
/** A still from a video, saved locally by scripts/video-thumbnails.mjs. */
export const videoStill = (id: string, still = "maxresdefault") => `/work/video/${id}-${still}.webp`;
export const INSTAGRAM = { handle: "@a2kash.7", href: "https://instagram.com/a2kash.7" };

/** Tools, grouped by craft. TODO: trim or add to match what you really use. */
export const SKILLS: { title: string; note: string; tools: string[] }[] = [
  { title: "AI & data", note: "Models, analysis, the hackathon work", tools: ["Python", "PyTorch", "scikit-learn", "Pandas", "NumPy", "OpenCV", "SQL"] },
  { title: "Web", note: "Client sites and product builds", tools: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP", "Three.js", "Node.js"] },
  { title: "Design", note: "UI/UX, branding, visual storytelling", tools: ["Figma", "Canva", "Affinity Designer", "Adobe Photoshop", "UI/UX", "Branding", "Layout"] },
  { title: "Video", note: "Cinematic stories and brand reels", tools: ["Cinematic editing", "Colour grading", "Storytelling", "AI video", "Motion graphics", "Brand reels"] },
];

/** What a visitor can ask for in the enquiry form. */
export const SERVICE_OPTIONS = ["Website design", "Web development", "UI/UX design", "Graphic design", "Video editing", "Creative content editing", "AI or hackathon project", "Something else"];
export const TIMELINES = ["As soon as possible", "Within a month", "1 to 3 months", "Flexible"];

/** The services, each with its own landing page at /services/[slug]/ for ad campaigns. */
export type Service = {
  slug: string;
  name: string;
  summary: string;
  metaTitle: string;
  metaDescription: string;
  kicker: string;
  headline: [string, string];
  intro: string;
  formService: string;
  cta: string;
  benefits: { title: string; text: string }[];
  work: "web" | "video";
};
export const SERVICES: Service[] = [
  {
    slug: "website-design",
    name: "Website design",
    summary: "Clean, memorable websites and UI/UX for brands that want to look the part, on every screen.",
    metaTitle: "Freelance Website Designer",
    metaDescription: "Website design and UI/UX by Aakash A, a freelance designer and developer in India. See live client websites and request a quote for yours.",
    kicker: "Freelance website designer",
    headline: ["A website that", "looks the part"],
    intro: "I design websites and interfaces for small businesses, creators and brands, and I build them too, so the design you approve is the site you get.",
    formService: "Website design",
    cta: "Get a website",
    benefits: [
      { title: "Designed around your business", text: "Layout, type and colour chosen for your customers, not a template shared with everyone else." },
      { title: "Made for phones first", text: "Most of your visitors arrive on a phone, so every page is laid out for one from the start." },
      { title: "Design and code in one place", text: "You talk directly to the person designing and building, with nothing lost between the two." },
    ],
    work: "web",
  },
  {
    slug: "web-development",
    name: "Web development",
    summary: "Fast, well-built sites and web apps in Next.js and React, from first sketch to launch.",
    metaTitle: "Freelance Web Developer",
    metaDescription: "Freelance web development by Aakash A: fast websites and web apps built with Next.js and React. See live client work and discuss your project.",
    kicker: "Freelance web developer",
    headline: ["Fast websites,", "built properly"],
    intro: "I build websites and web apps with Next.js, React and TypeScript, from landing pages and business sites to e-commerce and redesigns.",
    formService: "Web development",
    cta: "Start your project",
    benefits: [
      { title: "Modern, proven tools", text: "Next.js, React, TypeScript and Tailwind CSS, the same stack behind the sites below." },
      { title: "Built to load quickly", text: "Compressed images and careful code, because slow pages lose visitors." },
      { title: "From sketch to launch", text: "Planning, design, build and going live, handled by one developer you can talk to." },
    ],
    work: "web",
  },
  {
    slug: "video-editing",
    name: "Video editing",
    summary: "Reels, brand films and creative content, cut with clean pacing, colour work and storytelling.",
    metaTitle: "Freelance Video Editor",
    metaDescription: "Freelance video editing by Aakash A: reels, brand films and creative content with storytelling, clean cuts and colour work. Watch the work and get in touch.",
    kicker: "Freelance video editor",
    headline: ["Edits that keep", "people watching"],
    intro: "Cinematic, engaging edits for brands and creators: storytelling, clean cuts, colour work and AI-powered video, in the shape your platform needs.",
    formService: "Video editing",
    cta: "Discuss your project",
    benefits: [
      { title: "Story first", text: "Every cut serves the story you're telling, so people stay until the end." },
      { title: "Made for the platform", text: "Vertical reels or widescreen films, shaped for where they'll be watched." },
      { title: "Colour and finish", text: "Colour grading and motion graphics that make the footage feel considered." },
    ],
    work: "video",
  },
  {
    slug: "small-business",
    name: "Small business & startup websites",
    summary: "Everything a small business or startup needs to look credible online, in one place.",
    metaTitle: "Website Development for Small Businesses",
    metaDescription: "Websites for small businesses and startups by Aakash A, a freelance designer and developer in India. See real client sites and request a quote.",
    kicker: "For small businesses & startups",
    headline: ["Get your business", "looking its best"],
    intro: "I've built websites for local businesses in furniture, food supply, dentistry and construction. If yours needs to look credible online and bring in enquiries, let's talk.",
    formService: "Website design",
    cta: "Request a quote",
    benefits: [
      { title: "One person to talk to", text: "No agency layers: you work directly with the person making your site." },
      { title: "Built around enquiries", text: "Clear services and an obvious next step, so visitors know how to reach you." },
      { title: "Design and video too", text: "The same person can handle your graphics and video edits when you need them." },
    ],
    work: "web",
  },
];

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
