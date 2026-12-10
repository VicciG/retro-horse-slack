import assert from 'node:assert';
import { describe, it } from 'node:test';
import { createInternalServer } from '../../lib/internal-server.js';

describe('internal export server', () => {
  it('requires the backend authentication token', async () => {
    const server = createInternalServer({
      client: {
        canvases: {
          edit: async () => ({ ok: true }),
          sections: {
            lookup: async () => ({ ok: true, sections: [] }),
          },
        },
      },
      retroApi: {
        getExportData: async () => ({
          retro: {
            id: 'retro-1',
            canvasId: 'F123',
            channelId: 'C123',
            date: '2026-12-18',
            theme: 'Christmas',
            style: 'Liked / Learned / Lacked',
          },
          cards: [],
          actions: [],
        }),
      },
      token: 'internal-secret',
    });

    await server.listen();
    const port = server.address().port;
    assert.equal(server.address().address, '0.0.0.0');

    try {
      const unauthorised = await fetch(`http://localhost:${port}/internal/retros/retro-1/export`, {
        method: 'POST',
      });
      assert.equal(unauthorised.status, 401);

      const authorised = await fetch(`http://localhost:${port}/internal/retros/retro-1/export`, {
        method: 'POST',
        headers: { authorization: 'Bearer internal-secret' },
      });
      assert.equal(authorised.status, 200);
      assert.deepEqual(await authorised.json(), { status: 'exported' });
    } finally {
      await server.close();
    }
  });
});
