import { describe, it, expect } from 'vitest';
import { URLify } from './index';

describe('URLify', () => {
  describe('基本解析', () => {
    it('应正确解析完整 URL', () => {
      const url = new URLify('https://user:pass@example.com:8080/path?query=string#hash');
      expect(url.protocol).toBe('https:');
      expect(url.hostname).toBe('example.com');
      expect(url.port).toBe('8080');
      expect(url.pathname).toBe('/path');
      expect(url.search).toBe('?query=string');
      expect(url.hash).toBe('#hash');
      expect(url.username).toBe('user');
      expect(url.password).toBe('pass');
      expect(url.origin).toBe('https://example.com:8080');
    });

    it('应支持 URL 对象作为输入', () => {
      const native = new URL('https://example.com/path');
      const url = new URLify(native);
      expect(url.href).toBe('https://example.com/path');
    });

    it('应支持 base 参数', () => {
      const url = new URLify('/path', 'https://example.com');
      expect(url.href).toBe('https://example.com/path');
    });
  });

  describe('增强属性', () => {
    it('应正确获取 query 对象', () => {
      const url = new URLify('https://example.com?page=1&sort=desc&sort=asc');
      expect(url.query).toEqual({ page: '1', sort: ['desc', 'asc'] });
    });

    it('应正确处理单个 query 参数', () => {
      const url = new URLify('https://example.com?foo=1');
      expect(url.query).toEqual({ foo: '1' });
    });

    it('应获取 queryKeys', () => {
      const url = new URLify('https://example.com?a=1&b=2');
      expect(url.queryKeys).toEqual(['a', 'b']);
    });

    it('应获取 pathSegments', () => {
      const url = new URLify('https://example.com/api/v1/users');
      expect(url.pathSegments).toEqual(['api', 'v1', 'users']);
    });

    it('应判断 isAbsolute', () => {
      expect(new URLify('https://example.com').isAbsolute).toBe(true);
      expect(new URLify('/path', 'https://example.com').isAbsolute).toBe(false);
    });

    it('应判断 hasTrailingSlash', () => {
      expect(new URLify('https://example.com/').hasTrailingSlash).toBe(false);
      expect(new URLify('https://example.com/path/').hasTrailingSlash).toBe(true);
      expect(new URLify('https://example.com').hasTrailingSlash).toBe(false);
    });

    it('应获取 fileExtension', () => {
      expect(new URLify('https://example.com/file.txt').fileExtension).toBe('txt');
      expect(new URLify('https://example.com/file.tar.gz').fileExtension).toBe('gz');
      expect(new URLify('https://example.com/path/').fileExtension).toBeUndefined();
    });
  });

  describe('实例方法', () => {
    it('toString() 应返回完整 URL', () => {
      const url = new URLify('https://example.com/path');
      expect(url.toString()).toBe('https://example.com/path');
    });

  it('toJSON() 应返回包含所有属性的对象', () => {
    const url = new URLify('https://example.com/?page=1');
    const json = url.toJSON();
    expect(json).toHaveProperty('href', 'https://example.com/?page=1');
    expect(json).toHaveProperty('query', { page: '1' });
  });

    it('toRelative() 应返回相对路径', () => {
      const url = new URLify('https://example.com/path?query=1#hash');
      expect(url.toRelative()).toBe('/path?query=1#hash');
    });

    it('clone() 应返回深拷贝', () => {
      const url = new URLify('https://example.com');
      const cloned = url.clone();
      expect(cloned).not.toBe(url);
      expect(cloned.href).toBe(url.href);
    });

    it('getQuery() 应获取指定参数', () => {
      const url = new URLify('https://example.com?foo=bar');
      expect(url.getQuery('foo')).toBe('bar');
      expect(url.getQuery('baz')).toBeUndefined();
    });
  });

  describe('不可变更新', () => {
    it('withQuery 应返回新实例并合并 query', () => {
      const url = new URLify('https://example.com?page=1');
      const newUrl = url.withQuery({ sort: 'desc' });
      expect(newUrl).not.toBe(url);
      expect(newUrl.query).toEqual({ page: '1', sort: 'desc' });
      expect(url.query).toEqual({ page: '1' }); // 原实例不变
    });

    it('setQuery 应完全替换 query', () => {
      const url = new URLify('https://example.com?page=1&sort=asc');
      const newUrl = url.setQuery({ filter: 'active' });
      expect(newUrl.query).toEqual({ filter: 'active' });
    });

    it('withoutQuery 应删除单个参数', () => {
      const url = new URLify('https://example.com?page=1&sort=asc');
      const newUrl = url.withoutQuery('page');
      expect(newUrl.query).toEqual({ sort: 'asc' });
    });

    it('withoutQuery 应支持批量删除', () => {
      const url = new URLify('https://example.com?a=1&b=2&c=3');
      const newUrl = url.withoutQuery(['a', 'b']);
      expect(newUrl.query).toEqual({ c: '3' });
    });

    it('clearQuery 应清空所有参数', () => {
      const url = new URLify('https://example.com?page=1');
      const newUrl = url.clearQuery();
      expect(newUrl.query).toEqual({});
    });

    it('withPath 应替换路径', () => {
      const url = new URLify('https://example.com/old-path');
      const newUrl = url.withPath('/new-path');
      expect(newUrl.pathname).toBe('/new-path');
    });

    it('withHash 应替换 hash', () => {
      const url = new URLify('https://example.com#old');
      const newUrl = url.withHash('new');
      expect(newUrl.hash).toBe('#new');
    });
  });

  describe('静态方法', () => {
    it('parse 应创建 URLify 实例', () => {
      const url = URLify.parse('https://example.com');
      expect(url).toBeInstanceOf(URLify);
      expect(url.href).toBe('https://example.com/');
    });

    it('isValid 应正确判断 URL 合法性', () => {
      expect(URLify.isValid('https://example.com')).toBe(true);
      expect(URLify.isValid('not a url')).toBe(false);
      expect(URLify.isValid('/relative-path')).toBe(false);
    });

    it('join 应安全拼接路径', () => {
      expect(URLify.join('https://example.com', 'api', 'users')).toBe('https://example.com/api/users');
      expect(URLify.join('https://example.com/', '/api/', '/users')).toBe('https://example.com/api/users');
    });

    it('fromObject 应从对象构建 URL', () => {
      const url = URLify.fromObject({
        protocol: 'https:',
        hostname: 'example.com',
        pathname: '/api',
        query: { page: '1' }
      });
      expect(url.href).toBe('https://example.com/api?page=1');
    });
  });

  describe('边界情况', () => {
    it('应处理空 query', () => {
      const url = new URLify('https://example.com');
      expect(url.query).toEqual({});
    });

    it('应处理包含特殊字符的 query', () => {
      const url = new URLify('https://example.com?search=hello%20world');
      expect(url.getQuery('search')).toBe('hello world');
    });

    it('应处理重复参数名', () => {
      const url = new URLify('https://example.com?tag=a&tag=b');
      expect(url.query).toEqual({ tag: ['a', 'b'] });
    });
  });
});
