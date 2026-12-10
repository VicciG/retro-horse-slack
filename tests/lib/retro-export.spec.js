import assert from 'node:assert';
import { describe, it } from 'node:test';
import { buildRetroMarkdown } from '../../lib/retro-export.js';

describe('retro export', () => {
  it('groups anonymous cards and actions into Markdown', () => {
    const markdown = buildRetroMarkdown({
      retro: {
        id: 'retro-1',
        date: '2026-12-18',
        theme: 'Christmas',
        style: 'Liked / Learned / Lacked',
      },
      cards: [
        { category: 'Liked', text: 'Helpful pairing' },
        { category: 'Lacked', text: 'More planning time' },
      ],
      actions: [{ text: 'Schedule planning time', completed: false }],
    });

    assert.match(markdown, /### Liked/);
    assert.match(markdown, /^## Retro 2026-12-18$/m);
    assert.match(markdown, /Helpful pairing/);
    assert.match(markdown, /- \[ \] Schedule planning time/);
    assert.doesNotMatch(markdown, /submittedBy|author/);
    assert.doesNotMatch(markdown, /retro-1/);
    assert.doesNotMatch(markdown, /<!-- retro-export -->/);
  });

  it('rejects incomplete export data', () => {
    assert.throws(
      () =>
        buildRetroMarkdown({
          retro: { id: 'retro-1', date: '2026-12-18', theme: 'Christmas' },
          cards: [],
          actions: [],
        }),
      { message: 'Export data is missing retro.style' },
    );
  });
});
