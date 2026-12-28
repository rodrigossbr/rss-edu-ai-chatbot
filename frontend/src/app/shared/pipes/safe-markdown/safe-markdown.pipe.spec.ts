import { describe, expect, it } from 'vitest';
import { SafeMarkdownPipe } from './safe-markdown.pipe';

describe('SafeMarkdownPipe', () => {
  const pipe = new SafeMarkdownPipe();

  it('escapes raw HTML and renders safe markdown formatting and links', () => {
    const input =
      '<script>alert("xss")</script>\n**Negrito** *itálico* `codigo` [IBGE](https://ibge.gov.br)';
    const output = pipe.transform(input);

    expect(output).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
    expect(output).toContain('<strong>Negrito</strong>');
    expect(output).toContain('<em>itálico</em>');
    expect(output).toContain('<code>codigo</code>');
    expect(output).toContain(
      '<a href="https://ibge.gov.br" target="_blank" rel="noopener noreferrer">IBGE ↗</a>',
    );
    expect(output).toContain('<br />');
  });
});
