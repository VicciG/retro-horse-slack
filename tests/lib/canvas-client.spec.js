import assert from 'node:assert';
import { describe, it, mock } from 'node:test';
import { createTeamCanvas } from '../../lib/canvas-client.js';

describe('Canvas client', () => {
  it('explains when RetroBot is not in the channel', async () => {
    const error = new Error('not in channel');
    error.data = { error: 'not_in_channel' };
    const client = {
      canvases: {
        create: mock.fn(async () => {
          throw error;
        }),
      },
    };

    await assert.rejects(
      () =>
        createTeamCanvas({
          channelId: 'C123',
          client,
          title: 'Team retrospectives',
        }),
      {
        message: 'RetroBot must be invited to the selected channel before it can create a Canvas',
      },
    );
  });
});
