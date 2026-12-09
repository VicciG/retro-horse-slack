const uploadMarkdownFile = async ({ client, channelId, filename, content, fetchImplementation = globalThis.fetch }) => {
  if (typeof fetchImplementation !== 'function') {
    throw new Error('A fetch implementation is required');
  }

  const upload = await client.files.getUploadURLExternal({
    filename,
    length: Buffer.byteLength(content),
    snippet_type: 'markdown',
  });

  if (!upload.ok || !upload.upload_url || !upload.file_id) {
    throw new Error('Slack did not provide a file upload URL');
  }

  const uploadResponse = await fetchImplementation(upload.upload_url, {
    method: 'POST',
    headers: {
      'content-type': 'text/markdown',
    },
    body: content,
  });

  if (!uploadResponse.ok) {
    throw new Error(`Slack file upload failed with status ${uploadResponse.status}`);
  }

  const completed = await client.files.completeUploadExternal({
    channel_id: channelId,
    files: [{ id: upload.file_id, title: filename }],
    initial_comment: 'Canvas export fallback',
  });

  if (!completed.ok) {
    throw new Error('Slack did not confirm the file upload');
  }

  return completed;
};

export { uploadMarkdownFile };
