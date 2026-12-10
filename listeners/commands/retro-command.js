import { createPrepareView } from '../../lib/retro-views.js';

const retroCommandCallback = async ({ ack, body, client, respond, logger }) => {
  try {
    await ack();

    const subcommand = (body.text ?? '').trim().toLowerCase() || 'mount your horse';

    if (subcommand !== 'mount your horse') {
      const command = body.command ?? '/retro';
      await respond({
        response_type: 'ephemeral',
        text: `Use ${command} mount your horse to saddle up a retrospective.`,
      });
      return;
    }

    await client.views.open({
      trigger_id: body.trigger_id,
      view: createPrepareView({
        initialChannel: body.channel_id,
        initialTeam: body.team_id,
      }),
    });
  } catch (error) {
    logger.error(error);
  }
};

export { retroCommandCallback };
