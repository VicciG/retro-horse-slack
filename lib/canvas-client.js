const createInitialCanvasContent = () => ({
  type: 'markdown',
  markdown: [
    '# Team retrospectives',
    '',
    "This is the shared space for your team's retrospectives. Use it to saddle up upcoming retros, open the live ride, and keep completed results and actions in one place.",
    '',
    '## How to saddle up a retrospective',
    '',
    "1. Run `/retro mount your horse` in the team's Slack channel.",
    '2. Select the team channel, retro date, style, and theme.',
    "3. Wait for RetroHorse's announcement and ask team members to add anonymous cards before the ride begins.",
    '',
    '## How to begin a retrospective',
    '',
    '1. Open the retro announcement in the team channel.',
    '2. When the team is ready, click **Begin retro**.',
    '3. Click **Open retro** to open the retrospective web app.',
    '4. Review the submitted cards together, discuss them, and record actions.',
    '',
    '## Completed retrospectives',
    '',
    '## Actions',
    '',
  ].join('\n'),
});

const findOrCreateTeamCanvas = async ({ client, channelId, teamId, title }) => {
  const listed = await client.files.list({
    channel: channelId,
    ...(teamId ? { team_id: teamId } : {}),
    types: 'canvas',
  });

  if (!listed.ok) {
    throw new Error('Slack did not confirm the Canvas lookup');
  }

  const existingCanvas = listed.files?.find((file) => (file.title ?? file.name) === title);

  if (existingCanvas) {
    if (!existingCanvas.id) {
      throw new Error('Slack returned a Canvas without an ID');
    }

    return existingCanvas.id;
  }

  return createTeamCanvas({ client, channelId, title });
};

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
      throw new Error('RetroHorse must be invited to the selected channel before it can join the ride', {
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

export { appendCanvasContent, createInitialCanvasContent, createTeamCanvas, findOrCreateTeamCanvas };
