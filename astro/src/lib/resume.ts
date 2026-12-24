import { readFile } from "node:fs/promises";
import { parseFrontmatter } from "@astrojs/markdown-remark";

/** The parts of a JSON Resume entry (https://jsonresume.org/schema) that the CV page shows. */
interface Entry {
  name?: string;
  title?: string;
  position?: string;
  studyType?: string;
  organization?: string;
  institution?: string;
  area?: string;
  awarder?: string;
  publisher?: string;
  issuer?: string;
  startDate?: string;
  endDate?: string;
  date?: string;
  releaseDate?: string;
  location?: string;
  url?: string;
  summary?: string;
  highlights?: string[];
  level?: string;
  keywords?: string[];
  language?: string;
  fluency?: string;
}

const TIMELINES = [
  { title: "Experience", keys: ["work", "volunteer"] },
  { title: "Education", keys: ["education"] },
  { title: "Awards", keys: ["awards"] },
  { title: "Publications", keys: ["publications"] },
  { title: "Certificates", keys: ["certificates"] },
  { title: "Projects", keys: ["projects"] },
];

const LISTS = [
  { title: "Skills", key: "skills" },
  { title: "Languages", key: "languages" },
  { title: "Interests", key: "interests" },
];

const year = (date?: string) => date?.split("-")[0] ?? "";

function toTimelineEntry(entry: Entry) {
  const role = entry.position ?? entry.studyType ?? entry.title;
  const end = year(entry.endDate);
  return {
    period: entry.startDate ? `${year(entry.startDate)} - ${end || "Present"}` : end || year(entry.date ?? entry.releaseDate),
    location: entry.location,
    heading: role ?? entry.name,
    url: entry.url,
    organization: (role && entry.name) || entry.organization || entry.institution || entry.awarder || entry.publisher || entry.issuer,
    note: entry.area ?? entry.summary,
    items: entry.highlights ?? [],
  };
}

export async function getResume() {
  const resume = JSON.parse(await readFile("../assets/json/resume.json", "utf8"));
  const entriesOf = (key: string): Entry[] => resume[key] ?? [];
  const { name, label, email, phone, location, url, summary } = resume.basics;
  const contact: [string, string | undefined][] = [
    ["Name", name],
    ["Professional Title", label],
    ["Email", email],
    ["Phone", phone],
    ["Location", [location?.city, location?.region].filter(Boolean).join(", ")],
    ["Website", url],
  ];
  return {
    contact: contact.filter(([, value]) => value),
    summary: summary as string,
    timelines: TIMELINES.map(({ title, keys }) => ({ title, entries: keys.flatMap(entriesOf).map(toTimelineEntry) })).filter(
      ({ entries }) => entries.length
    ),
    lists: LISTS.map(({ title, key }) => ({
      title,
      entries: entriesOf(key).map((entry) => [
        (entry.name ?? entry.language) + (entry.level ? ` (${entry.level})` : ""),
        entry.fluency ?? entry.keywords?.join(", "),
      ]),
    })).filter(({ entries }) => entries.length),
  };
}

export async function cvPage() {
  const page = parseFrontmatter(await readFile("../_pages/cv.md", "utf8")).frontmatter as { description: string; cv_pdf: string; cv_format: string };
  // Jekyll could also render _data/cv.yml. Fail rather than publish the other file's content.
  if (page.cv_format !== "jsonresume")
    throw new Error("_pages/cv.md: the CV page renders assets/json/resume.json only, so cv_format must be jsonresume");
  return page;
}
