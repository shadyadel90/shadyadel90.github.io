/* ============================================================================
   PORTFOLIO CONTENT: the only file you need to edit.

   • First screen        → `hero` in `profile`.
   • Big figures         → `figures`.
   • Company apps        → `productionApps` (order = display order).
   • My own projects     → `projects`.
   • How I use AI        → `withAi`.
   • New CV              → replace the PDF in public/ (keep the filename, or
                           update it in `cvs`).

   Empty fields ("" or []) are hidden automatically.
   ========================================================================== */

/** A big figure and what a person feels because of it. */
export interface Figure {
  /** Small word before the number, e.g. "About". Leave "" to hide. */
  before: string;
  value: number;
  unit: string;
  what: string;
  /** One line, in the words of the person using the app. */
  feels: string;
}

/** A company app I worked on with a team. */
export interface ProductionApp {
  name: string;
  /** What the app is, one or two words. */
  kind: string;
  /** The one thing to remember: a problem I beat. "\n" is a new line on a computer. */
  headline: string;
  /** Two or three short proof points. Released work of mine only. */
  points: string[];
  /** The same on a computer: one strong sentence, then what else in it is mine. */
  lead: string;
  pieces: string[];
  /** Whose app it is, so that nobody takes it for a product of mine. */
  team: string;
  /** Still picture under public/, 1120 x 630, a clear frame of the clip. */
  image: string;
  /** The same for wide screens: nearly square, with the phone large. */
  wideImage: string;
  imageAlt: string;
  /** Clip under public/ without its ending. Leave "" for a still picture. */
  clip: string;
  /** Its nearly square cut for wide screens, with the ending. */
  wideClip: string;
  /** Small note on the picture. Leave "" to hide. */
  clipNote: string;
  /** Leave "" when the app is not in the store. */
  appStoreUrl: string;
}

/** Small card: the full story lives in the project's README. */
export interface Project {
  name: string;
  /** What the person using it gets, one sentence. */
  line: string;
  /** The tricky bit and how it is solved. Leave "" to hide. */
  hard: string;
  /** Small honest note under the text. Leave "" to hide. */
  small: string;
  /** Path under public/, 1120 x 630. */
  image: string;
  /** What the picture shows. */
  imageAlt: string;
  /** Card clip under public/ without its ending. Leave "" for a still picture. */
  clip: string;
  /** Small note on the picture, e.g. "Design preview". Leave "" to hide. */
  clipNote: string;
  /** Badge beside the name, e.g. "Demo" or "Team project". */
  badge: string;
  /** Leave "" to hide a link. */
  demoUrl: string;
  githubUrl: string;
}

export interface ExperienceEntry {
  role: string;
  organization: string;
  /** External org URL. Leave "" for plain text. */
  organizationUrl: string;
  location: string;
  period: string;
  highlights: string[];
}

/** One step of the way here, told once and in order on a computer. */
export interface PathStep {
  /** Large word above the line, e.g. "2019" or "Now". */
  year: string;
  role: string;
  organization: string;
  organizationUrl: string;
  period: string;
  text: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface Profile {
  /** Small line above the headline. */
  role: string;
  hero: {
    /** Who I am and why to stay, in one breath. */
    headline: string;
    sub: string;
  };
  productionApps: ProductionApp[];
  experience: ExperienceEntry[];
  skills: SkillGroup[];
  path: { title: string; steps: PathStep[] };
  about: {
    /** On a computer the section is these two sentences alone, large. */
    statement: string[];
    paragraphs: string[];
    facts: { label: string; value: string }[];
  };
  contact: {
    heading: string;
    blurb: string;
  };
}

/* -------------------------------------------------------- shared / site -- */

export const site = {
  name: "Shady Adel",
  location: "Egypt",
  email: "shadybusiness219@gmail.com",
  phone: "(+20) 114 172 9045",
  phoneHref: "tel:+201141729045",
  linkedinUrl: "https://www.linkedin.com/in/shadyadel9",
  githubUrl: "https://github.com/shadyadel90",
};

/** Short spoken introduction in the hero. It is a narrator, not Shady's own voice. */
export const voiceIntro = {
  /** Audio under public/. Leave "" to hide the player. */
  file: "audio/intro.mp3",
  length: "0:42",
  label: "Hear my story",
  transcript:
    "Open the App Store, and you'll find Shady's work. Mahmoud ElFar Market, with a full iOS performance plan. TAQA Volt, with filters that find the right charging station. And coming next, another app, moving to SwiftUI, screen by screen. Across the work, launches about eight hundred milliseconds faster, and up to eighty percent less network use. But Shady is about people, too. Curious by nature, and part of Mashrou' Siin, a tech community of more than five hundred. And before all that, the army. A first lieutenant, leading about forty people. The uniform is gone. The habit stayed: take a difficult problem, understand it deeply, and make things better.",
};

/** The two CVs, each one press away. `file` is inside public/. */
export const cvs = [
  { label: "iOS engineer", file: "Shady-Adel-iOS-CV.pdf" },
  { label: "AI product", file: "Shady-Adel-AI-Product-Engineer-CV.pdf" },
];

export const figures = {
  title: "Numbers you can feel.",
  items: [
    {
      before: "About",
      value: 800,
      unit: " ms",
      what: "faster to open",
      feels: "You tap, and you wait less.",
    },
    {
      before: "Up to",
      value: 80,
      unit: "%",
      what: "less data",
      feels: "Kinder to your data plan, and to a weak signal.",
    },
    {
      before: "About",
      value: 10,
      unit: "%",
      what: "less code",
      feels: "Less that can break when something changes.",
    },
  ] satisfies Figure[],
  /** Where the figures come from. They are not about one app. */
  note: "From my work on company apps at Innovitics, not from one app.",
};

/** Real screens of the two company apps, beside the headline on wide screens. */
export const heroPhones = [
  {
    clip: "clips/mahmoud-elfar-phone.mp4",
    image: "screenshots/apps/mahmoud-elfar-phone.webp",
    name: "Mahmoud ElFar Market",
    alt: "Mahmoud ElFar Market: searching for cheese",
  },
  {
    clip: "clips/taqa-volt-phone.mp4",
    image: "screenshots/apps/taqa-volt-phone.webp",
    name: "TAQA Volt",
    alt: "TAQA Volt: finding a charger that fits the car",
  },
];

const productionApps: ProductionApp[] = [
  {
    name: "Mahmoud ElFar Market",
    kind: "Groceries",
    headline: "When a payment fails,\nthe order doesn't have to.",
    points: [
      "I built the way back: pick another way to pay before the time runs out.",
      "Search and the product page are mine too.",
      "So are sign-up, your profile and your addresses.",
    ],
    lead: "I built the way back: another way to pay, before the time runs out.",
    pieces: ["Search", "Product page", "Sign-up", "Profile", "Addresses"],
    team: "Company app, team work at Innovitics",
    image: "screenshots/apps/mahmoud-elfar-card.webp",
    wideImage: "screenshots/apps/mahmoud-elfar-scene.webp",
    wideClip: "clips/mahmoud-elfar-scene.mp4",
    imageAlt: "Search results in the app",
    clip: "clips/mahmoud-elfar",
    clipNote: "",
    appStoreUrl:
      "https://apps.apple.com/eg/app/mahmoud-elfar-market/id1604071032",
  },
  {
    name: "TAQA Volt",
    kind: "Electric car charging",
    headline: "Tell it your plug once.\nIt remembers.",
    points: [
      "I built the filter that keeps your charger and connector for next time.",
      "The wallet top-up is mine too: an amount, a saved card, done.",
      "Adding a car got quicker, with a search for the brand.",
    ],
    lead: "I built the filter that keeps your charger and connector for next time.",
    pieces: ["Wallet top-up", "Adding a car", "Brand search"],
    team: "Company app, team work at Innovitics",
    image: "screenshots/apps/taqa-volt-card.webp",
    wideImage: "screenshots/apps/taqa-volt-scene.webp",
    wideClip: "clips/taqa-volt-scene.mp4",
    imageAlt: "Choosing a charger and a connector type in the app",
    clip: "clips/taqa-volt",
    clipNote: "",
    appStoreUrl: "https://apps.apple.com/eg/app/taqa-volt/id6478912475",
  },
];

/** My own projects (order = display order). */
export const projectsIntro =
  "Ideas I wanted to see working. The data in them is made up.";

export const projects: Project[] = [
  {
    name: "Keepside",
    line: "You get paid. It tells you how much to keep for tax.",
    hard: "AI can suggest a number, but it can't save one. Only you can.",
    small: "",
    image: "screenshots/projects/keepside.webp",
    imageAlt: "The app asks you to check a number before it is saved",
    clip: "clips/keepside",
    clipNote: "Design preview, not tax advice",
    badge: "Demo",
    demoUrl: "https://keepside-demo.lessons-brain.workers.dev/",
    githubUrl: "https://github.com/shadyadel90/crossborder-freelancer-ledger",
  },
  {
    name: "Stillwarm",
    line: "Good food left at closing time? One message, and a charity can take it.",
    hard: "AI writes the first draft. Nothing leaves the kitchen until a person says yes.",
    small: "",
    image: "screenshots/projects/stillwarm.webp",
    imageAlt: "Food left on a kitchen table at closing time",
    clip: "clips/stillwarm",
    clipNote: "Design preview, sample data",
    badge: "Demo",
    demoUrl: "https://stillwarm-demo.lessons-brain.workers.dev/",
    githubUrl: "https://github.com/shadyadel90/food-rescue-dispatch",
  },
  {
    name: "Talla",
    line: "Know what to wear today, from clothes you already have.",
    hard: "It cleans up your photos on your own device. They never go to an AI service.",
    small: "",
    image: "screenshots/projects/talla.webp",
    imageAlt: "The camera says that a photo of a denim jacket looks good",
    clip: "clips/talla",
    clipNote: "Sample clothes",
    badge: "Personal app",
    demoUrl: "",
    githubUrl: "https://github.com/shadyadel90/talla",
  },
  {
    name: "Food Delivery",
    line: "Order food and see how it's going.",
    hard: "Built with a team. I did the cart, the orders, the accounts and the admin side.",
    small: "",
    image: "screenshots/projects/food-delivery.webp",
    imageAlt: "The word Hungry beside an empty plate with a sad slice of lemon",
    clip: "clips/food-delivery",
    clipNote: "Design preview, sample data",
    badge: "Team project",
    demoUrl: "",
    // Add the repository link once it is public.
    githubUrl: "",
  },
];

/** How I use AI: three short lines, or one title and one sentence on a computer. */
export const withAi = {
  title: "AI helps me build. The decisions are mine.",
  titleLines: ["AI helps me build.", "The decisions are mine."],
  lead: "I pick the model for the job, give each one what it does best, and read what it writes before it goes anywhere.",
  lines: [
    "I pick the model for the job: a strong one for hard problems, a cheap one for simple ones.",
    "I read what it writes before it goes anywhere.",
    "Claude, Codex, Cursor and Gemini, each for what it does best.",
  ],
};

const beyondEngineering = {
  statement: [
    "I like people as much as code.",
    "Give me a hard problem. I'll take it apart, understand it, and make it better.",
  ],
  paragraphs: [
    "I didn't start in software. I was an army officer first. It taught me to stay calm and own the result.",
    "I like people as much as code. At Mashrou' Siin I help others find their next step.",
    "Give me a hard problem. I'll take it apart, understand it, and make it better.",
  ],
  facts: [
    { label: "Location", value: "Egypt" },
    {
      label: "Education",
      value: "BSc Computer Science, Kafr El-Shiekh University (2015 to 2019)",
    },
    {
      label: "Service",
      value: "First Lieutenant, Egyptian Armed Forces (2019 to 2022)",
    },
    { label: "Community", value: "Community Manager, Mashrou' Siin" },
  ],
};

/* ------------------------------------------------------------- the page -- */

export const profile: Profile = {
  role: "iOS engineer",
  hero: {
    headline: "I'm Shady. I build iPhone apps, and AI products of my own.",
    sub: "Fast to open, easy to use. The hard part is mine, so it isn't yours.",
  },
  productionApps,
  experience: [
    {
      role: "iOS Developer",
      organization: "Innovitics",
      organizationUrl: "https://www.innovitics.com/en",
      location: "Cairo, Egypt",
      period: "Dec 2024 — Present",
      highlights: [
        "I build and look after 3+ iPhone apps.",
        "I made them faster and easier to change.",
        "I brought AI into how we build.",
      ],
    },
    {
      role: "Community Manager",
      organization: "Mashrou' Siin",
      organizationUrl: "https://m-siin.vercel.app/",
      location: "Egypt",
      period: "Nov 2024 — Present",
      highlights: [
        "A tech community of 500+ people in 5+ cities. I help run it.",
        "I helped with 50+ workshops and meetups.",
        "What we made was seen 250,000+ times.",
      ],
    },
    {
      role: "First Lieutenant",
      organization: "Egyptian Armed Forces",
      organizationUrl: "https://www.mod.gov.eg/ModWebSite/Default.aspx",
      location: "Sidi Barani, Egypt",
      period: "Nov 2019 — Apr 2022",
      highlights: [
        "I led about 40 people, often under pressure.",
        "I planned the work and made sure it happened on time.",
        "I trained new people.",
      ],
    },
  ],
  skills: [
    { category: "iPhone", items: ["Swift", "SwiftUI", "UIKit", "Combine", "Objective-C"] },
    { category: "Structure", items: ["MVVM-C", "VIPER", "SOLID", "Concurrency"] },
    { category: "Testing and shipping", items: ["Unit tests", "UI tests", "Git", "CI/CD"] },
    { category: "AI", items: ["Claude", "Codex", "Cursor", "Gemini", "MCP", "Agents"] },
  ],
  path: {
    title: "From the army to the App Store.",
    steps: [
      {
        year: "2015",
        role: "BSc Computer Science",
        organization: "Kafr El\u2011Shiekh University",
        organizationUrl: "",
        period: "2015 to 2019",
        text: "Four years of computer science.",
      },
      {
        year: "2019",
        role: "First Lieutenant",
        organization: "Egyptian Armed Forces",
        organizationUrl: "https://www.mod.gov.eg/ModWebSite/Default.aspx",
        period: "Nov 2019 to Apr 2022",
        text: "I led about 40 people, often under pressure. It taught me to stay calm and own the result.",
      },
      {
        year: "2024",
        role: "Community Manager",
        organization: "Mashrou' Siin",
        organizationUrl: "https://m-siin.vercel.app/",
        period: "Nov 2024 to today",
        text: "I help run a tech community of 500+ people in 5+ cities, with 50+ workshops and meetups so far.",
      },
      {
        year: "Now",
        role: "iOS Developer",
        organization: "Innovitics",
        organizationUrl: "https://www.innovitics.com/en",
        period: "Dec 2024 to today",
        text: "I build and look after 3+ iPhone apps. They got faster and easier to change, and AI is part of how we build.",
      },
    ],
  },
  about: beyondEngineering,
  contact: {
    heading: "Let's talk.",
    blurb: "Have an app, an idea or a job in mind? Write to me.",
  },
};
