declare module "sanitize-html" {
  interface Options {
    allowedTags?: string[];
    allowedAttributes?: Record<string, string[]>;
    allowedSchemes?: string[];
    allowedSchemesByTag?: Record<string, string[]>;
    allowVulnerableTags?: boolean;
    disableVulnerableTags?: boolean;
    nonTextTags?: string[];
    exclusiveTags?: Record<string, string[]>;
    enforceSafeStyles?: boolean;
    parser?: {
      decodeEntities?: boolean;
      selfClosing?: string[];
    };
  }

  export default function sanitizeHtml(html: string, options?: Options): string;
}
