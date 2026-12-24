declare module "bibtex-parse" {
  /** Field names are upper case; `key` and `type` are lower case. */
  export function entries(bibtex: string): Record<string, string>[];
}
