import assert from 'node:assert';
import { describe, it, mock } from 'node:test';
import { beginRetroActionCallback } from '../../../listeners/actions/retro-actions.js';

describe('retro action callbacks', () => {
  it('creates a session and posts the web application link', async () => {
    const client = {
      chat: { postMessage: mock.fn(), postEphemeral: mock.fn() },
    };
    const retroApi = {
      createSession: mock.fn(async () => ({
        url: 'https://retro.example.test/session/1',
        date: '2026-12-18',
      })),
    };

    await beginRetroActionCallback({
      ack: mock.fn(),
      body: {
        actions: [
          {
            value: JSON.stringify({
              retroId: 'retro-1',
              channelId: 'C123',
              style: 'liked-learned-lacked',
            }),
          },
        ],
        channel: { id: 'C123' },
        user: { id: 'U123' },
      },
      client,
      logger: { error: mock.fn() },
      retroApi,
    });

    assert.equal(retroApi.createSession.mock.callCount(), 1);
    assert.equal(client.chat.postMessage.mock.callCount(), 1);
    assert.match(client.chat.postMessage.mock.calls[0].arguments[0].blocks[0].text.text, /2026-12-18/);
  });
});
