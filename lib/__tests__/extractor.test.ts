import { describe, test, expect } from 'vitest';
import { extractArticle } from '../extractor';
import { JSDOM } from 'jsdom';

describe('extractArticle', () => {
  test('extracts article from a valid HTML document', () => {
    const html = `
      <html>
        <head><title>Test Title</title></head>
        <body>
          <article>
            <h1>Article Header</h1>
            <p>This is the first paragraph.</p>
            <p>This is the second paragraph.</p>
          </article>
        </body>
      </html>
    `;
    const dom = new JSDOM(html, { url: 'https://example.com/article' });
    const result = extractArticle(dom.window.document, 'https://example.com/article');

    expect(result).not.toBeNull();
    expect(result?.title).toBe('Test Title');
    expect(result?.content).toContain('# Test Title');
    expect(result?.content).toContain('This is the first paragraph.');
    expect(result?.url).toBe('https://example.com/article');
  });

  test('returns null for truly empty or unparseable content', () => {
    const html = '<html><head><title>Empty</title></head><body></body></html>';
    const dom = new JSDOM(html);
    const result = extractArticle(dom.window.document, 'https://example.com');
    
    expect(result).toBeNull();
  });

  test('converts HTML to Markdown with ATX headers', () => {
    const html = `
      <html>
        <head><title>Main Title</title></head>
        <body>
          <article>
            <h1>Main Title</h1>
            <h2>Sub Section</h2>
            <p>Some text.</p>
          </article>
        </body>
      </html>
    `;
    const dom = new JSDOM(html);
    const result = extractArticle(dom.window.document, 'https://example.com');
    
    expect(result).not.toBeNull();
    expect(result?.content).toContain('# Main Title');
    expect(result?.content).toContain('## Sub Section');
  });

  test('handles code blocks correctly', () => {
    const html = `
      <html>
        <head><title>Code Test</title></head>
        <body>
          <article>
            <h1>Code Test</h1>
            <pre><code>console.log("hello");</code></pre>
          </article>
        </body>
      </html>
    `;
    const dom = new JSDOM(html);
    const result = extractArticle(dom.window.document, 'https://example.com');
    
    expect(result).not.toBeNull();
    expect(result?.content).toContain('```');
    expect(result?.content).toContain('console.log("hello");');
  });
});
