import type { URLifyJSON, QueryObject } from './types';

export class URLify {
  private _url: URL;
  private _isAbsolute: boolean;

  constructor(url: string | URL, base?: string | URL) {
    this._url = new URL(url, base);
    this._isAbsolute = typeof url === 'string' && /^[a-z][a-z0-9+.-]*:/i.test(url);
  }

  // ===== Native Properties =====
  get href(): string { return this._url.href; }
  get protocol(): string { return this._url.protocol; }
  get host(): string { return this._url.host; }
  get hostname(): string { return this._url.hostname; }
  get port(): string { return this._url.port; }
  get pathname(): string { return this._url.pathname; }
  get search(): string { return this._url.search; }
  get hash(): string { return this._url.hash; }
  get username(): string { return this._url.username; }
  get password(): string { return this._url.password; }
  get origin(): string { return this._url.origin; }

  // ===== Enhanced Properties =====
  get query(): Record<string, string | string[]> {
    const result: Record<string, string | string[]> = {};
    this._url.searchParams.forEach((value, key) => {
      const existing = result[key];
      if (existing) {
        result[key] = Array.isArray(existing) ? [...existing, value] : [existing, value];
      } else {
        result[key] = value;
      }
    });
    return result;
  }

  get queryKeys(): string[] {
    return Array.from(this._url.searchParams.keys());
  }

  get pathSegments(): string[] {
    return this._url.pathname.split('/').filter(Boolean);
  }

  get isAbsolute(): boolean { return this._isAbsolute; }

  get hasTrailingSlash(): boolean {
    return this._url.pathname.endsWith('/') && this._url.pathname !== '/';
  }

  get fileExtension(): string | undefined {
    const segments = this.pathSegments;
    if (segments.length === 0) return undefined;
    const lastSegment = segments[segments.length - 1];
    const dotIndex = lastSegment.lastIndexOf('.');
    return dotIndex > 0 ? lastSegment.slice(dotIndex + 1) : undefined;
  }

  // ===== Instance Methods =====
  toString(): string {
    return this._url.toString();
  }

  toJSON(): URLifyJSON {
    return {
      href: this.href,
      protocol: this.protocol,
      host: this.host,
      hostname: this.hostname,
      port: this.port,
      pathname: this.pathname,
      search: this.search,
      hash: this.hash,
      username: this.username,
      password: this.password,
      origin: this.origin,
      query: this.query,
      queryKeys: this.queryKeys,
      pathSegments: this.pathSegments,
      isAbsolute: this.isAbsolute,
      hasTrailingSlash: this.hasTrailingSlash,
      fileExtension: this.fileExtension,
    };
  }

  toRelative(): string {
    return `${this.pathname}${this.search}${this.hash}`;
  }

  clone(): URLify {
    return new URLify(this._url.toString());
  }

  getQuery(key: string): string | string[] | undefined {
    const values = this._url.searchParams.getAll(key);
    if (values.length === 0) return undefined;
    if (values.length === 1) return values[0];
    return values;
  }

  withQuery(query: QueryObject): URLify {
    const newUrl = this.clone();
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null) {
        newUrl._url.searchParams.delete(key);
      } else if (Array.isArray(value)) {
        newUrl._url.searchParams.delete(key);
        value.forEach((v) => {
          if (v !== undefined && v !== null) {
            newUrl._url.searchParams.append(key, String(v));
          }
        });
      } else {
        newUrl._url.searchParams.set(key, String(value));
      }
    });
    return new URLify(newUrl._url.toString());
  }

  withoutQuery(key: string | string[]): URLify {
    const newUrl = this.clone();
    const keys = Array.isArray(key) ? key : [key];
    keys.forEach((k) => newUrl._url.searchParams.delete(k));
    return new URLify(newUrl._url.toString());
  }

  setQuery(query: QueryObject): URLify {
    const newUrl = this.clone();
    newUrl._url.search = '';
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null) {
        return;
      } else if (Array.isArray(value)) {
        value.forEach((v) => {
          if (v !== undefined && v !== null) {
            newUrl._url.searchParams.append(key, String(v));
          }
        });
      } else {
        newUrl._url.searchParams.set(key, String(value));
      }
    });
    return new URLify(newUrl._url.toString());
  }

  clearQuery(): URLify {
    const newUrl = this.clone();
    newUrl._url.search = '';
    return new URLify(newUrl._url.toString());
  }

  withPath(path: string): URLify {
    const newUrl = this.clone();
    newUrl._url.pathname = path;
    return new URLify(newUrl._url.toString());
  }

  withHash(hash: string): URLify {
    const newUrl = this.clone();
    newUrl._url.hash = hash.startsWith('#') ? hash : `#${hash}`;
    return new URLify(newUrl._url.toString());
  }

  // ===== Static Methods =====
  static parse(url: string): URLify {
    return new URLify(url);
  }

  static isValid(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  static join(...parts: string[]): string {
    if (parts.length === 0) return '';
    
    const firstPart = parts[0];
    const hasProtocol = /^[a-z][a-z0-9+.-]*:/i.test(firstPart);
    
    let result = parts[0];
    for (let i = 1; i < parts.length; i++) {
      const part = parts[i];
      const isAbsolutePath = part.startsWith('/');
      
      if (isAbsolutePath) {
        result = result.replace(/\/$/, '') + part;
      } else if (result.endsWith('/')) {
        result += part;
      } else {
        result += '/' + part;
      }
    }
    
    // Clean up duplicate slashes (except in protocol)
    if (hasProtocol) {
      const protocolMatch = result.match(/^[a-z][a-z0-9+.-]*:\/\//i);
      if (protocolMatch) {
        const protocol = protocolMatch[0];
        const rest = result.slice(protocol.length).replace(/\/+/g, '/');
        return protocol + rest;
      }
    }
    
    return hasProtocol ? result : result.replace(/\/+/g, '/');
  }

  static fromObject(obj: {
    protocol?: string;
    username?: string;
    password?: string;
    hostname?: string;
    port?: string | number;
    pathname?: string;
    search?: string;
    hash?: string;
    query?: Record<string, string | string[]>;
  }): URLify {
    const url = new URL('http://localhost');
    
    if (obj.protocol) url.protocol = obj.protocol;
    if (obj.username) url.username = obj.username;
    if (obj.password) url.password = obj.password;
    if (obj.hostname) url.hostname = obj.hostname;
    if (obj.port) url.port = String(obj.port);
    if (obj.pathname) url.pathname = obj.pathname;
    if (obj.search) url.search = obj.search;
    if (obj.hash) url.hash = obj.hash;
    
    if (obj.query) {
      url.search = '';
      Object.entries(obj.query).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((v) => url.searchParams.append(key, v));
        } else {
          url.searchParams.set(key, value);
        }
      });
    }
    
    return new URLify(url.toString());
  }
}

// Named exports for tree-shaking
export const parse = URLify.parse;
export const isValid = URLify.isValid;
export const join = URLify.join;
export const fromObject = URLify.fromObject;

export default URLify;
