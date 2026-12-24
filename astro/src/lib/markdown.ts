import { createMarkdownProcessor, type RemarkPlugin } from "@astrojs/markdown-remark";
import { jekyllSyntax } from "./jekyll.mjs";

const processor = await createMarkdownProcessor({ remarkPlugins: [[jekyllSyntax as unknown as RemarkPlugin, { posts: [] }]] });

/** Renders Markdown that sits in front matter or JSON. */
export const markdown = async (text: string): Promise<string> => (await processor.render(text)).code;

/** The same for one line of text, without the paragraph around it. */
export const inlineMarkdown = async (text: string): Promise<string> => (await markdown(text)).replace(/^<p>|<\/p>$/g, "");
