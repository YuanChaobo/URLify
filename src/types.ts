export interface URLifyJSON {
  href: string;
  protocol: string;
  host: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  username: string;
  password: string;
  origin: string;
  query: Record<string, string | string[]>;
  queryKeys: string[];
  pathSegments: string[];
  isAbsolute: boolean;
  hasTrailingSlash: boolean;
  fileExtension?: string;
}

export type QueryValue = string | number | boolean | undefined | null;
export type QueryObject = Record<string, QueryValue | QueryValue[]>;
