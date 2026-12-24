import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

// Front matter writes lists as YAML arrays or as space-separated strings.
const list = z.union([z.string().transform((value) => value.split(/\s+/)), z.array(z.string())]).default([]);

const fromFolder = (base: string, pattern: string | string[] = "*.md") =>
  glob({ base, pattern, generateId: ({ entry }) => entry.replace(/\.md$/, "") });

const article = z.object({
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  published: z.boolean().default(true),
  tags: list,
  math: z.boolean().default(false),
  css: z.array(z.string()).default([]),
  js: z.array(z.string()).default([]),
  toc: z.object({ beginning: z.boolean().default(false), sidebar: z.union([z.string(), z.boolean()]).default(false) }).optional(),
});

const posts = defineCollection({
  loader: fromFolder("../_posts"),
  schema: article.extend({
    categories: list,
    series: z.string().optional(),
    series_title: z.string().optional(),
    series_description: z.string().optional(),
    part: z.number().optional(),
  }),
});

const projects = defineCollection({
  loader: fromFolder("../_projects", ["*.md", "!infi_details.md"]),
  schema: article.extend({
    importance: z.number().optional(),
    img: z.string().optional(),
    github: z.url().optional(),
    website: z.url().optional(),
  }),
});

const steps = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    body: z.string(),
    formulas: z.array(z.string()).optional(),
    where: z.string().optional(),
    detail: z.string().optional(),
    shapes: z.string().optional(),
    bounds: z.array(z.number()).optional(),
    stage: z.record(z.string(), z.unknown()).optional(),
  })
);

const policies = defineCollection({
  loader: fromFolder("../_robot_policies"),
  schema: z.object({
    title: z.string(),
    model_name: z.string(),
    full_name: z.string(),
    description: z.string(),
    order: z.number(),
    facts: z.array(z.object({ label: z.string(), value: z.string() })),
    policy: z.object({ horizon: z.number(), execute: z.number(), fps: z.number() }),
    steps,
    training_steps: steps,
    results: z.object({
      measured: z.boolean(),
      summary: z.string(),
      metrics: z.array(z.object({ name: z.string(), value: z.string().optional(), method: z.string() })),
      protocol: z.array(z.string()),
    }),
    links: z.array(z.object({ label: z.string(), url: z.url(), note: z.string().optional() })),
  }),
});

const policyIndex = defineCollection({
  loader: fromFolder("../_pages", "robot-policy.md"),
  schema: z.object({ title: z.string(), heading: z.string(), description: z.string() }),
});

const pages = defineCollection({
  loader: fromFolder("../_pages", "about.md"),
  schema: z.object({ subtitle: z.string(), description: z.string(), keywords: z.string() }),
});

export const collections = { posts, projects, policies, policyIndex, pages };
