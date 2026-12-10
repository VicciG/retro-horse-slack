import assert from 'node:assert';
import { describe, it, mock } from 'node:test';
import { createInitialCanvasContent, findOrCreateTeamCanvas } from '../../lib/canvas-client.js';

describe('Canvas client', () => {
  it('creates initial content with retrospective guidance', () => {
    const { markdown } = createInitialCanvasContent();

    assert.match(markdown, /shared space for your team's retrospectives/);
    assert.match(markdown, /`\/retro mount your horse`/);
    assert.match(markdown, /anonymous cards/);
    assert.match(markdown, /\*\*Begin retro\*\*/);
    assert.match(markdown, /\*\*Open retro\*\*/);
    assert.match(markdown, /## Completed retrospectives/);
    assert.match(markdown, /## Actions/);
  });

  it('reuses the matching Canvas in a channel', async () => {
    const client = {
      files: {
        list: mock.fn(async () => ({
          ok: true,
          files: [{ id: 'F123', title: 'Team retrospectives' }],
        })),
      },
      canvases: {
        create: mock.fn(),
      },
    };

    const canvasId = await findOrCreateTeamCanvas({
      channelId: 'C123',
      client,
      teamId: 'T123',
      title: 'Team retrospectives',
    });

    assert.equal(canvasId, 'F123');
    assert.equal(client.files.list.mock.calls[0].arguments[0].types, 'canvas');
    assert.equal(client.files.list.mock.calls[0].arguments[0].team_id, 'T123');
    assert.equal(client.canvases.create.mock.callCount(), 0);
  });

  it('creates a Canvas when the channel has no matching Canvas', async () => {
    const client = {
      files: {
        list: mock.fn(async () => ({ ok: true, files: [] })),
      },
      canvases: {
        create: mock.fn(async () => ({ ok: true, canvas_id: 'F123' })),
      },
    };

    const canvasId = await findOrCreateTeamCanvas({
      channelId: 'C123',
      client,
      teamId: 'T123',
      title: 'Team retrospectives',
    });

    assert.equal(canvasId, 'F123');
    assert.equal(client.canvases.create.mock.callCount(), 1);
    assert.deepEqual(client.canvases.create.mock.calls[0].arguments[0].document_content, createInitialCanvasContent());
  });

  it('explains when RetroHorse is not in the channel', async () => {
    const error = new Error('not in channel');
    error.data = { error: 'not_in_channel' };
    const client = {
      files: {
        list: mock.fn(async () => ({ ok: true, files: [] })),
      },
      canvases: {
        create: mock.fn(async () => {
          throw error;
        }),
      },
    };

    await assert.rejects(
      () =>
        findOrCreateTeamCanvas({
          channelId: 'C123',
          client,
          teamId: 'T123',
          title: 'Team retrospectives',
        }),
      {
        message: 'RetroHorse must be invited to the selected channel before it can join the ride',
      },
    );
  });
});
