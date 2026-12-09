import { appendCanvasContent } from './canvas-client.js';
import { buildRetroMarkdown, createExportFilename } from './retro-export.js';
import { createCanvasFailureMessage } from './retro-messages.js';
import { uploadMarkdownFile } from './slack-file-exporter.js';

const exportRetro = async ({ client, fetchImplementation = globalThis.fetch, retroApi, retroId }) => {
  const exportData = await retroApi.getExportData(retroId);
  const canvasId = exportData?.retro?.canvasId;
  const channelId = exportData?.retro?.channelId;

  if (!canvasId || !channelId) {
    throw new Error('Export data is missing Canvas or channel information');
  }

  const markdown = buildRetroMarkdown(exportData);

  try {
    await appendCanvasContent({
      client,
      canvasId,
      markdown,
      sectionLookupText: `Retro ${exportData.retro.date} (${exportData.retro.id})`,
    });
    return { status: 'exported' };
  } catch (error) {
    const filename = createExportFilename(retroId);
    await uploadMarkdownFile({
      client,
      channelId,
      filename,
      content: markdown,
      fetchImplementation,
    });
    await client.chat.postMessage({
      channel: channelId,
      ...createCanvasFailureMessage({ filename }),
    });
    await retroApi.recordExportFailure(retroId, {
      reason: error.message,
      filename,
    });
    return { status: 'fallback-file', filename };
  }
};

export { exportRetro };
