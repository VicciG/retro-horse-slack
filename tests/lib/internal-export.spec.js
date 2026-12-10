import assert from 'node:assert';
import { describe, it, mock } from 'node:test';
import { exportRetro } from '../../lib/internal-export.js';

const exportData = {
  retro: {
    id: 'retro-1',
    canvasId: 'F123',
    channelId: 'C123',
    date: '2026-12-18',
    theme: 'Christmas',
    style: 'Liked / Learned / Lacked',
  },
  cards: [{ category: 'Liked', text: 'Helpful pairing' }],
  actions: [{ text: 'Keep pairing', completed: false }],
};

describe('retro export integration', () => {
  it('writes export content to the team Canvas', async () => {
    const client = {
      canvases: {
        edit: mock.fn(async () => ({ ok: true })),
        sections: {
          lookup: mock.fn(async () => ({ ok: true, sections: [] })),
        },
      },
      files: {
        getUploadURLExternal: mock.fn(),
        completeUploadExternal: mock.fn(),
      },
      chat: { postMessage: mock.fn() },
    };
    const retroApi = {
      getExportData: mock.fn(async () => exportData),
      recordExportFailure: mock.fn(),
    };

    const result = await exportRetro({ client, retroApi, retroId: 'retro-1' });

    assert.deepEqual(result, { status: 'exported' });
    assert.equal(client.canvases.edit.mock.callCount(), 1);
    assert.equal(client.canvases.sections.lookup.mock.calls[0].arguments[0].criteria.contains_text, 'Retro 2026-12-18');
    assert.equal(client.files.getUploadURLExternal.mock.callCount(), 0);
  });

  it('uploads a Markdown fallback when Canvas editing fails', async () => {
    const client = {
      canvases: {
        edit: mock.fn(async () => ({ ok: false })),
        sections: {
          lookup: mock.fn(async () => ({ ok: true, sections: [] })),
        },
      },
      files: {
        getUploadURLExternal: mock.fn(async () => ({
          ok: true,
          upload_url: 'https://upload.example.test',
          file_id: 'F456',
        })),
        completeUploadExternal: mock.fn(async () => ({ ok: true })),
      },
      chat: { postMessage: mock.fn() },
    };
    const retroApi = {
      getExportData: mock.fn(async () => exportData),
      recordExportFailure: mock.fn(async () => ({ ok: true })),
    };
    const fetchImplementation = mock.fn(async () => ({ ok: true, status: 200 }));

    const result = await exportRetro({
      client,
      fetchImplementation,
      retroApi,
      retroId: 'retro-1',
    });

    assert.deepEqual(result, { status: 'fallback-file', filename: 'retro-retro-1.md' });
    assert.equal(fetchImplementation.mock.callCount(), 1);
    assert.equal(client.files.completeUploadExternal.mock.callCount(), 1);
    assert.equal(client.chat.postMessage.mock.callCount(), 1);
    assert.equal(retroApi.recordExportFailure.mock.callCount(), 1);
  });

  it('replaces an existing retro section instead of appending a duplicate', async () => {
    const client = {
      canvases: {
        edit: mock.fn(async () => ({ ok: true })),
        sections: {
          lookup: mock.fn(async () => ({
            ok: true,
            sections: [{ id: 'section-1' }],
          })),
        },
      },
      files: {
        getUploadURLExternal: mock.fn(),
        completeUploadExternal: mock.fn(),
      },
      chat: { postMessage: mock.fn() },
    };
    const retroApi = {
      getExportData: mock.fn(async () => exportData),
      recordExportFailure: mock.fn(),
    };

    await exportRetro({ client, retroApi, retroId: 'retro-1' });

    assert.equal(client.canvases.edit.mock.calls[0].arguments[0].changes[0].operation, 'replace');
    assert.equal(client.canvases.edit.mock.calls[0].arguments[0].changes[0].section_id, 'section-1');
  });
});
