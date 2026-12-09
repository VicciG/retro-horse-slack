const createInitialCanvasContent = () => ({
  type: 'markdown',
  markdown: '# Team retrospectives\n\n## Completed retrospectives\n\n## Actions\n',
});

const createTeamCanvas = async ({ client, channelId, title }) => {
  let response;

  try {
    response = await client.canvases.create({
      channel_id: channelId,
      title,
      document_content: createInitialCanvasContent(),
    });
  } catch (error) {
    if (error.data?.error === 'not_in_channel') {
      throw new Error('RetroBot must be invited to the selected channel before it can create a Canvas', {
        cause: error,
      });
    }
    throw error;
  }

  if (!response.ok || !response.canvas_id) {
    throw new Error('Slack did not return a Canvas ID');
  }

  return response.canvas_id;
};

const appendCanvasContent = async ({ client, canvasId, markdown, sectionLookupText }) => {
  const lookup = await client.canvases.sections.lookup({
    canvas_id: canvasId,
    criteria: {
      section_types: ['h2'],
      contains_text: sectionLookupText,
    },
  });

  if (!lookup.ok) {
    throw new Error('Slack did not confirm the Canvas section lookup');
  }

  const existingSection = lookup.sections?.[0];
  const response = await client.canvases.edit({
    canvas_id: canvasId,
    changes: [
      {
        operation: existingSection ? 'replace' : 'insert_at_end',
        ...(existingSection ? { section_id: existingSection.id } : {}),
        document_content: {
          type: 'markdown',
          markdown,
        },
      },
    ],
  });

  if (!response.ok) {
    throw new Error('Slack did not confirm the Canvas edit');
  }

  return response;
};

export { appendCanvasContent, createInitialCanvasContent, createTeamCanvas };
