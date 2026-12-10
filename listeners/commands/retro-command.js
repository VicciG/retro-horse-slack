import { createPrepareView } from '../../lib/retro-views.js';

const retroCommandCallback = async ({ ack, body, client, respond, logger }) => {
  try {
    await ack();

    const [subcommand = 'prepare'] = (body.text ?? '').trim().toLowerCase().split(/\s+/);

    if (subcommand !== 'prepare') {
      const command = body.command ?? '/retro';
      await respond({
        response_type: 'ephemeral',
        text: `Use ${command} prepare to prepare a retrospective.`,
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
