import { createRetroStartedMessage } from '../../lib/retro-messages.js';
import { createSubmitCardView } from '../../lib/retro-views.js';
import { notifyUserEphemerally } from '../../lib/slack-notifications.js';

const parseActionValue = (value) => {
  try {
    return JSON.parse(value);
  } catch (error) {
    throw new Error('Retro action value is invalid', { cause: error });
  }
};

const submitCardActionCallback = async ({ ack, body, client, logger }) => {
  try {
    await ack();
    const action = parseActionValue(body.actions[0].value);

    await client.views.open({
      trigger_id: body.trigger_id,
      view: createSubmitCardView(action),
    });
  } catch (error) {
    logger.error(error);
  }
};

const beginRetroActionCallback = async ({ ack, body, client, logger, retroApi }) => {
  try {
    await ack();
    const action = parseActionValue(body.actions[0].value);
    const session = await retroApi.createSession(action.retroId, {
      channelId: action.channelId,
      userId: body.user.id,
    });

    if (!session?.url || !session.date) {
      throw new Error('Retro API returned an invalid session');
    }

    await client.chat.postMessage({
      channel: action.channelId,
      ...createRetroStartedMessage({ url: session.url, date: session.date }),
    });
  } catch (error) {
    logger.error(error);
    await notifyUserEphemerally({
      channel: body.channel.id,
      client,
      logger,
      text: 'The retro ride could not get underway. Please try again.',
      userId: body.user.id,
    });
  }
};

const webLinkActionCallback = async ({ ack }) => {
  await ack();
};

export { beginRetroActionCallback, parseActionValue, submitCardActionCallback, webLinkActionCallback };
