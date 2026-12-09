import assert from 'node:assert';
import { describe, it } from 'node:test';
import { createRetroApiClient } from '../../lib/retro-api-client.js';

const response = (status, body) => ({
  ok: status >= 200 && status < 300,
  status,
  async text() {
    return JSON.stringify(body);
  },
});

describe('retro API client', () => {
  it('sends authenticated JSON requests', async () => {
    const calls = [];
    const client = createRetroApiClient({
      baseUrl: 'https://retro.example.test/',
      token: 'secret',
      fetchImplementation: async (url, options) => {
        calls.push({ url: String(url), options });
        return response(200, { id: 'retro-1' });
      },
    });

    const result = await client.createRetro({ channelId: 'C123' });

    assert.deepEqual(result, { id: 'retro-1' });
    assert.equal(calls[0].url, 'https://retro.example.test/retros');
    assert.equal(calls[0].options.headers.authorization, 'Bearer secret');
    assert.equal(calls[0].options.body, JSON.stringify({ channelId: 'C123' }));
  });

  it('returns no Canvas for a not-found mapping', async () => {
    const client = createRetroApiClient({
      baseUrl: 'https://retro.example.test',
      fetchImplementation: async () => response(404, { error: 'not_found' }),
    });

    assert.equal(await client.findTeamCanvas('C123'), null);
  });

  it('raises an error for failed backend requests', async () => {
    const client = createRetroApiClient({
      baseUrl: 'https://retro.example.test',
      fetchImplementation: async () => response(500, { error: 'failed' }),
    });

    await assert.rejects(() => client.getExportData('retro-1'), {
      message: 'Retro API request failed with status 500',
      status: 500,
    });
  });
});
