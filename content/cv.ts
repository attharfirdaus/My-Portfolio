import type { Project } from "./projects";

// Every fact here comes from the owner's CV. The phone number shows on the About page only.
export const NAME = "Muhammad Attharsyah Firdaus Sultan";
export const INTRO =
  "Fullstack engineer in Bandung, Indonesia. Master's student at ITB, focused on data science, machine learning and AI agents.";
export const EMAIL = "muhatthar@gmail.com";
export const LINKEDIN = "linkedin.com/in/muhammad-attharsyah";
export const INSTAGRAM = "instagram.com/attharfrs";
export const PHONE = "0852 4084 1962";
export const PLACE = "Based in Bandung, Indonesia";

type Month = [year: number, month: number];
export type Entry = {
  id: string;
  name: string;
  /** Short role for the timeline, where space is tight. */
  short: string;
  role: string;
  dates: string;
  city: string;
  from: Month;
  /** Missing while it is still going on. */
  to?: Month;
  points: string[];
  gpa?: string;
  projects?: Project["slug"][];
};

export const education: Entry[] = [
  {
    id: "itb",
    name: "Institut Teknologi Bandung",
    short: "Master's degree",
    role: "Master of Information Systems and Technology",
    dates: "Feb 2026 to present",
    city: "Bandung",
    from: [2026, 2],
    gpa: "4.00",
    points: ["Focus on data science, machine learning and AI agents."],
  },
  {
    id: "brawijaya",
    name: "Brawijaya University",
    short: "Bachelor of Computer Science",
    role: "Bachelor of Computer Science",
    dates: "Aug 2021 to Jun 2025",
    city: "Malang",
    from: [2021, 8],
    to: [2025, 6],
    gpa: "3.74",
    points: ["Worked as a lab assistant and joined RAION Community and FEEL-IT 2022 during the degree."],
  },
];

export const work: Entry[] = [
  {
    id: "sayang",
    name: "Sayang",
    short: "Freelance fullstack engineer",
    role: "Freelance fullstack engineer",
    dates: "Jul 2026 to Dec 2026",
    city: "Bandung",
    from: [2026, 7],
    to: [2026, 12],
    points: [
      "Built and shipped a custom Shopify store for an Indonesian fashion accessories brand, end to end.",
      "Wrote the theme in Liquid, with its own typography and color system.",
      "Connected Midtrans payments and set flat-rate shipping by zone.",
      "Set up the production domain, DNS records and email from the brand's own address.",
    ],
    projects: ["sayang"],
  },
  {
    id: "dibimbing",
    name: "Dibimbing.id",
    short: "Fullstack engineer intern",
    role: "Fullstack engineer intern",
    dates: "Feb 2024 to Jun 2024",
    city: "South Jakarta",
    from: [2024, 2],
    to: [2024, 6],
    points: [
      "Fixed 16 bugs in the admin website, on the server and the client side.",
      "Added dark mode to 30 sections of the Learning Center.",
      "Rebuilt 10 sections of the Dibimbing.id landing page and 2 of Cakrawala University's.",
      "Built the saved talent, interview and internship assignment pages of LMS HPHC.",
    ],
    projects: ["lms-hphc", "dark-mode"],
  },
  {
    id: "cakrawala",
    name: "Cakrawala University",
    short: "Lecturer assistant",
    role: "Basic programming lecturer assistant",
    dates: "Mar 2024 to Jun 2024",
    city: "South Jakarta",
    from: [2024, 3],
    to: [2024, 6],
    points: ["Taught basic programming in JavaScript and Python.", "Ran 4 meetings for more than 40 participants."],
  },
  {
    id: "filkom",
    name: "FILKOM UB",
    short: "Lab assistant",
    role: "Lab assistant",
    dates: "Aug 2023 to Dec 2023",
    city: "Malang",
    from: [2023, 8],
    to: [2023, 12],
    points: [
      "Helped run the Algorithm and Data Structure practicum in the odd semester of 2023.",
      "99% of the students in the practicum passed.",
    ],
  },
];

export const organizations: Entry[] = [
  {
    id: "raion",
    name: "RAION Community",
    short: "Mobile app programmer",
    role: "Mobile app programmer, staff",
    dates: "May 2023 to Jun 2025",
    city: "Malang",
    from: [2023, 5],
    to: [2025, 6],
    points: [
      "Took part in the RAION internship program and the internal RAION Hackjam competition.",
      "Won 2nd place in the Hackjam mobile app competition in 2023.",
    ],
  },
  {
    id: "feel-it",
    name: "FEEL-IT 2022",
    short: "Accompanying staff",
    role: "Accompanying division, staff",
    dates: "Jul 2022 to Nov 2022",
    city: "Malang",
    from: [2022, 7],
    to: [2022, 11],
    points: ["Staff of the accompanying division."],
  },
];

export const achievements = [
  { name: "2nd place, RAION Hackjam", detail: "Mobile app competition, 2023" },
  { name: "React Developer course", detail: "ID Camp, 2023" },
];

/** Places a skill was used, in the order of the ports. */
export const PLACES = [
  { name: "Sayang", href: "/projects/sayang/" },
  { name: "LMS HPHC", href: "/projects/lms-hphc/" },
  { name: "PAUD Connect", href: "/projects/paud-connect/" },
  { name: "Dark Mode", href: "/projects/dark-mode/" },
  { name: "Cakrawala University", href: "/experience/#cakrawala" },
];

export const LEVELS = ["Expert", "Advanced", "Intermediate", "Basic"] as const;
type Level = (typeof LEVELS)[number];
export type Skill = { name: string; level: Level; used?: number[] };

// Where a skill was used is read from each project's stack and still needs confirmation (PRD section 7).
// Highest level first: the patch panel leaves a gap where the level changes.
// From the owner, not from the CV: Fullstack development, Front-end Expert, and where GitHub, HTML and CSS were used.
export const skills: Skill[] = [
  { name: "Front-end development", level: "Expert", used: [0, 1, 2, 3] },
  { name: "TypeScript", level: "Expert", used: [1, 2, 3] },
  { name: "Chakra UI", level: "Expert", used: [1, 2, 3] },
  { name: "GraphQL", level: "Expert", used: [1, 3] },
  { name: "GitHub", level: "Expert", used: [0, 1, 2, 3] },
  { name: "Fullstack development", level: "Advanced", used: [0, 1, 2] },
  { name: "React.js", level: "Advanced", used: [1, 2, 3] },
  { name: "Tailwind CSS", level: "Advanced", used: [2] },
  { name: "JavaScript", level: "Advanced", used: [4] },
  { name: "HTML", level: "Advanced", used: [0, 1, 2, 3] },
  { name: "CSS", level: "Advanced", used: [0, 1, 2, 3] },
  { name: "Back-end development", level: "Intermediate", used: [1, 2] },
  { name: "Python", level: "Intermediate", used: [4] },
  { name: "Android development", level: "Expert" },
  { name: "Android Studio", level: "Expert" },
  { name: "Java", level: "Advanced" },
  { name: "Firebase", level: "Intermediate" },
  { name: "MySQL", level: "Intermediate" },
  { name: "XML", level: "Intermediate" },
  { name: "Kotlin", level: "Basic" },
  { name: "PHP", level: "Basic" },
  { name: "Figma", level: "Basic" },
];

/** "Used in LMS HPHC, Dark Mode", or where it was taught. */
export const usedIn = (used: number[]) =>
  used.includes(4) ? `Taught at ${PLACES[4].name}` : `Used in ${used.map((i) => PLACES[i].name).join(", ")}`;

export const LANGUAGES = ["Indonesian, native", "English, conversational"];

export const about = [
  "I'm a fullstack engineer in Bandung and a master's student in Information Systems and Technology at Institut Teknologi Bandung, where I focus on data science, machine learning and AI agents.",
  "I work on both the server and the interface. I built the Shopify store for Sayang, PAUD Connect for a preschool in Malang, and parts of LMS HPHC as an intern at Dibimbing.id. I have also taught programming at two universities.",
];
