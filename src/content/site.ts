// The single source of the site's words, shared by the website and the game.
// Change copy here and both update. Agreed copy and the reasons behind it:
// docs/content/01-site-copy.md. Australian spelling; the site speaks as "we".

export const COMPANY = {
  name: "Erudit",
  legalName: "Erudit Pty Ltd",
  email: "eljefe@erudit.com.au",
  tagline: "A boutique Australian IT consultancy with a global mindset",
} as const;

/** The five sections, in the order the game suggests visiting them. */
export type SectionId = "hq" | "workshop" | "market" | "news" | "phone";
export const SECTION_ORDER: SectionId[] = ["hq", "workshop", "market", "news", "phone"];

export interface Section {
  /** Heading, used as the section title on the website and in the game. */
  title: string;
  /** Short label for navigation. */
  navLabel: string;
  /** The place in the game's town. */
  place: string;
  /** In-page anchor on the home page. */
  anchor: string;
  /** The section's own page. */
  path: string;
  /** Bright colour for fills (game markers, badges). */
  color: string;
  /** Darker shade of the same colour that passes contrast as text on the light site. */
  ink: string;
}

export const SECTIONS: Record<SectionId, Section> = {
  hq: { title: "Who we are", navLabel: "Who we are", place: "Erudit HQ", anchor: "who", path: "/about", color: "#3fc1d9", ink: "#0e6b7a" },
  workshop: {
    title: "What makes us different",
    navLabel: "Why us",
    place: "The Workshop",
    anchor: "different",
    path: "/why-us",
    color: "#f0883c",
    ink: "#9a4410",
  },
  market: { title: "Services", navLabel: "Services", place: "The Market", anchor: "services", path: "/services", color: "#e2508f", ink: "#9e2459" },
  news: { title: "Blog", navLabel: "Blog", place: "The Newsstand", anchor: "blog", path: "/blog", color: "#6cc04a", ink: "#2f6a19" },
  phone: { title: "Contact", navLabel: "Contact", place: "The Phone Box", anchor: "contact", path: "/contact", color: "#e8453c", ink: "#a8261f" },
};

export const HERO = {
  kicker: COMPANY.tagline,
  headline: "We actually do the work. On time, on budget, no nonsense.",
  lead: "Take a walk around our town, or read on. Every stop below is a place in the game.",
  playLabel: "Play the tour",
};

// ---------- 1. Who we are ----------

export const WHO_WE_ARE = [
  "Erudit is a boutique Australian IT consultancy with a global mindset. Don’t let the word “consultancy” fool you: we do the work ourselves, and we’re focused on tangible results for our clients, delivered on time and on budget.",
  "We specialise in websites for small businesses and large corporates, digital experience platforms (Sitecore and Optimizely), cloud (Azure and AWS), architecture, solution and cybersecurity reviews, and AI-enabled development and testing using custom LLM workflows and AI agents that run in your own environment.",
];

// ---------- 2. What makes us different ----------

export const DIFFERENT = [
  "Experience with some of the world’s biggest businesses and busiest websites",
  "A hands-on, no-nonsense approach to delivery",
  "Deep expertise in good old-fashioned computer science, solution design and system architecture",
  "AI-enabled delivery that keeps our solutions cost-effective",
];

// ---------- 3. Services ----------

export type ServiceId = "websites" | "cloud" | "architecture" | "security";
export const SERVICE_ORDER: ServiceId[] = ["websites", "cloud", "architecture", "security"];

export interface Service {
  name: string;
  /** Anchor on the services page: /services#<slug>. */
  slug: string;
  /** Short label for tabs. */
  tab: string;
  /** Upper-case label painted on the market stall's awning. */
  awning: string;
  color: string;
  text: string;
}

export const SERVICES: Record<ServiceId, Service> = {
  websites: {
    slug: "websites",
    name: "Websites",
    tab: "Websites",
    awning: "WEBSITES",
    color: "#e5a11f",
    text: "Website design, development and testing, for small and medium businesses and large corporates.",
  },
  cloud: {
    slug: "cloud-dxp",
    name: "Cloud & DXP",
    tab: "Cloud & DXP",
    awning: "CLOUD & DXP",
    color: "#2a7fd4",
    text: "Solution design and development on the leading cloud platforms (Azure and AWS) and some of the best DXPs and CMSs available (Sitecore and Optimizely).",
  },
  architecture: {
    slug: "architecture-reviews",
    name: "Architecture reviews",
    tab: "Architecture",
    awning: "ARCHITECTURE",
    color: "#7a52c7",
    text: "Reviews of existing and target-state architectures, with a focus on quality attributes and non-functional requirements such as performance and security.",
  },
  security: {
    slug: "performance-security",
    name: "Performance & security",
    tab: "Security",
    awning: "SECURITY",
    color: "#c8402f",
    text: "Hands-on assessments of how your solution performs and how well it stands up to cybersecurity threats in the age of AI.",
  },
};

// ---------- 4. Blog ----------

export const BLOG = {
  intro: "Notes from our work: what we’re building, testing and learning.",
  allPosts: "All posts",
  readPost: "Read the post",
};

// ---------- 5. Contact ----------

export const CONTACT = {
  intro: "Tell us about your project.",
  emailLabel: `Email ${COMPANY.email}`,
  form: {
    title: "Send us a message",
    name: "Your name",
    email: "Your email",
    message: "Your message",
    send: "Send message",
    sending: "Sending…",
    success: "Thanks, your message has been sent. We’ll be in touch.",
    error: `Something went wrong and your message wasn’t sent. Please try again, or email us at ${COMPANY.email}.`,
    privacy: "We only use your details to reply to you.",
  },
};

// ---------- Moving between the website and the game ----------

export const TOUR = {
  seeInGame: "See it in the game",
  nextStop: "Next stop",
  backToStart: "Back to the start",
  /** Link in a game panel to the same section on the website. */
  openAsPage: "Open this page on the website",
};

/** Search and social descriptions for each section page, built from the agreed copy. */
export const SECTION_DESCRIPTIONS: Record<SectionId, string> = {
  hq: WHO_WE_ARE[0],
  workshop: `${DIFFERENT[0]}. ${DIFFERENT[1]}.`,
  market: `${SERVICE_ORDER.map((id) => SERVICES[id].name).join(", ")}.`,
  news: BLOG.intro,
  phone: `${CONTACT.intro} Email ${COMPANY.email}.`,
};

export const META = {
  title: "Erudit | Boutique Australian IT consultancy",
  description:
    "Erudit is a boutique Australian IT consultancy: websites, Sitecore and Optimizely, Azure and AWS, architecture and security reviews, and AI-enabled delivery.",
};
