import assert from 'node:assert';
import { beforeEach, describe, it, mock } from 'node:test';
import { prepareRetroViewCallback, submitCardViewCallback } from '../../../listeners/views/retro-views.js';

const prepareView = (teamId = 'T123') => ({
  private_metadata: JSON.stringify({ sourceTeamId: teamId }),
  state: {
    values: {
      retro_channel: { value: { selected_conversation: 'C123' } },
      retro_date: { value: { selected_date: '2026-12-18' } },
      retro_style: {
        value: { selected_option: { value: 'liked-learned-lacked-longed' } },
      },
      retro_theme: { value: { selected_option: { value: 'christmas' } } },
    },
  },
});

describe('retro view callbacks', () => {
  let fakeAck;
  let fakeClient;
  let fakeLogger;

  beforeEach(() => {
    fakeAck = mock.fn();
    fakeClient = {
      chat: {
        postMessage: mock.fn(),
        postEphemeral: mock.fn(),
      },
      files: {
        list: mock.fn(async () => ({ ok: true, files: [] })),
      },
      canvases: {
        create: mock.fn(async () => ({ ok: true, canvas_id: 'F123' })),
      },
    };
    fakeLogger = { error: mock.fn() };
  });

  it('reuses an existing Canvas when preparing a retro', async () => {
    const retroApi = {
      createRetro: mock.fn(async () => ({ id: 'retro-1' })),
    };
    fakeClient.files.list = mock.fn(async () => ({
      ok: true,
      files: [{ id: 'F123', title: 'Team retrospectives' }],
    }));

    await prepareRetroViewCallback({
      ack: fakeAck,
      body: { team: { id: 'T123' }, user: { id: 'U123' }, view: prepareView() },
      client: fakeClient,
      logger: fakeLogger,
      retroApi,
    });

    assert.equal(fakeClient.canvases.create.mock.callCount(), 0);
    assert.equal(fakeClient.chat.postMessage.mock.callCount(), 1);
    assert.equal(retroApi.createRetro.mock.calls[0].arguments[0].canvasId, 'F123');
  });

  it('uses the team stored in modal metadata for org-installed submissions', async () => {
    const retroApi = {
      createRetro: mock.fn(async () => ({ id: 'retro-1' })),
    };
    fakeClient.files.list = mock.fn(async () => ({
      ok: true,
      files: [{ id: 'F123', title: 'Team retrospectives' }],
    }));

    await prepareRetroViewCallback({
      ack: fakeAck,
      body: { team: null, user: { id: 'U123' }, view: prepareView('T123') },
      client: fakeClient,
      logger: fakeLogger,
      retroApi,
    });

    assert.equal(retroApi.createRetro.mock.calls[0].arguments[0].teamId, 'T123');
  });

  it('creates a Canvas when the channel has none', async () => {
    const retroApi = {
      createRetro: mock.fn(async () => ({ id: 'retro-1' })),
    };

    await prepareRetroViewCallback({
      ack: fakeAck,
      body: { team: { id: 'T123' }, user: { id: 'U123' }, view: prepareView() },
      client: fakeClient,
      logger: fakeLogger,
      retroApi,
    });

    assert.equal(fakeClient.canvases.create.mock.callCount(), 1);
    assert.equal(retroApi.createRetro.mock.calls[0].arguments[0].canvasId, 'F123');
  });

  it('submits a card anonymously', async () => {
    const retroApi = { submitCard: mock.fn(async () => ({ id: 'card-1' })) };
    const body = {
      user: { id: 'U123' },
      view: {
        private_metadata: JSON.stringify({
          retroId: 'retro-1',
          channelId: 'C123',
          style: 'liked-learned-lacked',
        }),
        state: {
          values: {
            card_category: {
              value: { selected_option: { value: 'liked' } },
            },
            card_text: { value: { value: 'Helpful pairing' } },
          },
        },
      },
    };

    await submitCardViewCallback({
      ack: fakeAck,
      body,
      client: fakeClient,
      logger: fakeLogger,
      retroApi,
    });

    assert.deepEqual(retroApi.submitCard.mock.calls[0].arguments[1], {
      category: 'liked',
      text: 'Helpful pairing',
      submittedBy: 'U123',
      anonymous: true,
    });
    assert.match(fakeClient.chat.postEphemeral.mock.calls[0].arguments[0].text, /anonymous/);
  });

  it('does not mask a channel membership error with notification failure', async () => {
    const slackError = new Error('not in channel');
    slackError.data = { error: 'not_in_channel' };
    fakeClient.canvases.create = mock.fn(async () => {
      throw slackError;
    });
    fakeClient.chat.postEphemeral = mock.fn(async () => {
      throw slackError;
    });
    const retroApi = {};

    await prepareRetroViewCallback({
      ack: fakeAck,
      body: { team: { id: 'T123' }, user: { id: 'U123' }, view: prepareView() },
      client: fakeClient,
      logger: fakeLogger,
      retroApi,
    });

    assert.match(fakeLogger.error.mock.calls[0].arguments[0], /finding or creating the team Canvas/);
    assert.match(fakeLogger.error.mock.calls[0].arguments[1].message, /must be invited/);
    assert.equal(fakeLogger.error.mock.callCount(), 2);
  });

  it('logs the failing preparation stage when the backend cannot create the retro', async () => {
    const retroApi = {
      createRetro: mock.fn(async () => {
        throw new Error('backend unavailable');
      }),
    };

    await prepareRetroViewCallback({
      ack: fakeAck,
      body: { team: { id: 'T123' }, user: { id: 'U123' }, view: prepareView() },
      client: fakeClient,
      logger: fakeLogger,
      retroApi,
    });

    assert.match(fakeLogger.error.mock.calls[0].arguments[0], /creating the retro in the backend/);
  });
});
