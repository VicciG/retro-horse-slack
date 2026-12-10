import assert from 'node:assert';
import { it, mock } from 'node:test';
import { retroCommandCallback } from '../../listeners/commands/retro-command.js';

it('stores the workspace ID in the preparation modal metadata', async () => {
  const client = {
    views: {
      open: mock.fn(),
    },
  };

  await retroCommandCallback({
    ack: mock.fn(),
    body: {
      channel_id: 'C123',
      team_id: 'T123',
      text: 'mount your horse',
      trigger_id: 'trigger-1',
    },
    client,
    logger: { error: mock.fn() },
    respond: mock.fn(),
  });

  const view = client.views.open.mock.calls[0].arguments[0].view;
  assert.equal(JSON.parse(view.private_metadata).sourceTeamId, 'T123');
});
