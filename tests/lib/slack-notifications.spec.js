import assert from 'node:assert';
import { describe, it, mock } from 'node:test';
import { notifyUserEphemerally } from '../../lib/slack-notifications.js';

describe('Slack notifications', () => {
  it('does not throw when the target channel is unavailable', async () => {
    const error = new Error('not in channel');
    const client = {
      chat: {
        postEphemeral: mock.fn(async () => {
          throw error;
        }),
      },
    };
    const logger = { error: mock.fn() };

    const result = await notifyUserEphemerally({
      channelId: 'C123',
      client,
      logger,
      text: 'Unable to saddle up retro',
      userId: 'U123',
    });

    assert.equal(result, false);
    assert.deepEqual(logger.error.mock.calls[0].arguments, [error]);
  });
});
