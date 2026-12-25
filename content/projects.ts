// Facts come from the CV. The order of the parts still needs the owner's confirmation (PRD section 7).
export type Side = "front" | "back";
export type Part = { name: string; detail?: string; step?: string; side: Side };
export type Project = {
  slug: "sayang" | "lms-hphc" | "paud-connect" | "dark-mode";
  name: string;
  /** Heading of the project page, when the short name does not say enough. */
  title?: string;
  kind: string;
  role: string;
  dates: string;
  summary: string;
  action: string;
  link?: { label: string; href: string };
  stack: string;
  /** Same order as the devices in lib/layout.ts. */
  parts: Part[];
  note?: string;
};

const STACK = "Next.js, Node.js, GraphQL, PostgreSQL, TypeScript, Chakra UI";

export const projects: Project[] = [
  {
    slug: "sayang",
    name: "Sayang",
    kind: "Shopify storefront",
    role: "Freelance fullstack engineer",
    dates: "Jul 2026 to Dec 2026",
    summary: "A custom Shopify store for an Indonesian fashion accessories brand, built and shipped end to end.",
    action: "Trace an order",
    link: { label: "Visit store", href: "https://sayang.co.id" },
    stack: "Shopify, Liquid, Midtrans",
    parts: [
      {
        name: "Storefront",
        detail: "Liquid theme written from scratch: homepage, catalogue, lookbook, about, cart drawer, newsletter.",
        step: "The order starts in the storefront.",
        side: "front",
      },
      {
        name: "Midtrans",
        detail: "Payment gateway for the store.",
        step: "Midtrans handles the payment.",
        side: "back",
      },
      {
        name: "Shipping",
        detail: "Flat rates by zone, chosen after checking Shopify's Carrier Service API against plan limits.",
        step: "Shipping uses the flat rate for the zone.",
        side: "back",
      },
      {
        name: "Email and domain",
        detail: "Production domain, DNS records and email from the brand's own address.",
        step: "Email goes out from the brand's own address.",
        side: "back",
      },
    ],
  },
  {
    slug: "lms-hphc",
    name: "LMS HPHC",
    kind: "Hiring and internships",
    role: "Fullstack developer",
    dates: "May 2024 to Jun 2024",
    summary: "Dibimbing.id's partner companies use it to follow bootcamp alumni through their internships.",
    action: "Trace an interview",
    stack: STACK,
    parts: [
      {
        name: "Next.js app",
        detail: "Pages for saved talent, interviews and internship assignments.",
        step: "The interview starts in the Next.js app.",
        side: "front",
      },
      {
        name: "GraphQL API",
        detail: "Interview schedules and evaluation results, served by Node.js.",
        step: "The GraphQL API handles the interview schedule.",
        side: "back",
      },
      {
        name: "PostgreSQL",
        detail: "Keeps talent, interview and assignment records.",
        step: "PostgreSQL keeps the interview record.",
        side: "back",
      },
    ],
  },
  {
    slug: "paud-connect",
    name: "PAUD Connect",
    kind: "School management",
    role: "Fullstack developer",
    dates: "Aug 2025 to Sep 2025",
    summary: "Helps PAUD Mawar, a preschool in Tlogomas, Malang, manage student data and school activities.",
    action: "Trace a student record",
    link: { label: "Visit site", href: "https://paudmawar.vercel.app" },
    stack: "Next.js, Node.js, MongoDB, TypeScript, Chakra UI, Tailwind CSS",
    parts: [
      {
        name: "Next.js app",
        detail: "Interface in Chakra UI and Tailwind CSS.",
        step: "The student record starts in the Next.js app.",
        side: "front",
      },
      {
        name: "Node.js server",
        detail: "Server-side application in TypeScript.",
        step: "The Node.js server handles the record.",
        side: "back",
      },
      {
        name: "MongoDB",
        detail: "Student and activity records.",
        step: "MongoDB keeps the student record.",
        side: "back",
      },
      {
        name: "Google Drive API",
        detail: "Connected to the web app.",
        step: "The server also connects to the Google Drive API.",
        side: "back",
      },
    ],
  },
  {
    slug: "dark-mode",
    name: "Dark Mode",
    title: "Learning Center Dark Mode",
    kind: "Dibimbing.id Learning Center",
    role: "Fullstack developer",
    dates: "Mar 2024 to May 2024",
    summary:
      "Dark mode for Dibimbing.id's Learning Center, the site where its customers watch lessons, take quizzes and look for internships.",
    action: "Flip the switch",
    link: { label: "Visit Learning Center", href: "https://learn.dibimbing.id/" },
    stack: STACK,
    note: "30 sections of the Learning Center, in five areas.",
    parts: [
      {
        name: "This page is the demo",
        detail: "The switch changes this whole site. Flip it again to go back.",
        side: "front",
      },
      { name: "Dashboard", side: "front" },
      { name: "Course", side: "front" },
      { name: "Remote internship", side: "front" },
      { name: "Class", side: "front" },
      { name: "Edit profile", side: "front" },
    ],
  },
];

export const project = (slug: string) => projects.find((p) => p.slug === slug)!;
