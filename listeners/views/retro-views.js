import { findOrCreateTeamCanvas } from '../../lib/canvas-client.js';
import { createRetroAnnouncement } from '../../lib/retro-messages.js';
import { getStyle, getTheme } from '../../lib/retro-options.js';
import { PREPARE_VIEW_ID, SUBMIT_CARD_VIEW_ID } from '../../lib/retro-views.js';
import { notifyUserEphemerally } from '../../lib/slack-notifications.js';

const getSelectedValue = (view, blockId) => {
  const value = view.state.values[blockId]?.value?.selected_option?.value;

  if (!value) {
    throw new Error(`Missing selected value for ${blockId}`);
  }

  return value;
};

const getSelectedConversation = (view, blockId) => {
  const value = view.state.values[blockId]?.value?.selected_conversation;

  if (!value) {
    throw new Error(`Missing selected conversation for ${blockId}`);
  }

  return value;
};

const getInputValue = (view, blockId) => {
  const input = view.state.values[blockId]?.value;
  const value = input?.value ?? input?.selected_date;

  if (!value) {
    throw new Error(`Missing input value for ${blockId}`);
  }

  return value;
};

const prepareRetroViewCallback = async ({ ack, body, client, logger, retroApi }) => {
  let stage = 'acknowledging the modal';

  try {
    logger.info?.('Received retro saddle-up submission');
    await ack();

    stage = 'reading submitted form values';
    const channelId = getSelectedConversation(body.view, 'retro_channel');
    const date = getInputValue(body.view, 'retro_date');
    const style = getSelectedValue(body.view, 'retro_style');
    const theme = getSelectedValue(body.view, 'retro_theme');
    const metadata = JSON.parse(body.view.private_metadata ?? '{}');
    const teamId = body.team?.id ?? body.team_id ?? metadata.sourceTeamId;
    const styleDefinition = getStyle(style);
    const themeDefinition = getTheme(theme);

    if (!styleDefinition || !themeDefinition) {
      throw new Error('Retro configuration contains an unsupported option');
    }

    if (!teamId) {
      throw new Error('Slack did not provide a workspace ID for retro preparation');
    }

    stage = 'finding or creating the team Canvas';
    const canvasId = await findOrCreateTeamCanvas({
      client,
      channelId,
      teamId,
      title: 'Team retrospectives',
    });

    stage = 'creating the retro in the backend';
    const retro = await retroApi.createRetro({
      teamId,
      channelId,
      canvasId,
      date,
      style,
      theme,
      createdBy: body.user.id,
    });

    if (!retro?.id) {
      throw new Error('Retro API returned an invalid retro');
    }

    stage = 'posting the retro announcement';
    await client.chat.postMessage({
      channel: channelId,
      ...createRetroAnnouncement({
        retroId: retro.id,
        channelId,
        date,
        theme: themeDefinition.label,
        style: styleDefinition.label,
        styleValue: style,
      }),
    });
    logger.info?.(`Retro ${retro.id} saddled up successfully`);
  } catch (error) {
    logger.error?.(`Retro saddle-up failed during ${stage}`, error);
    const channelId = body.view.state.values.retro_channel?.value?.selected_conversation;
    if (channelId) {
      await notifyUserEphemerally({
        client,
        channelId,
        logger,
        userId: body.user.id,
        text: 'The retro could not be saddled up. Please try again.',
      });
    }
  }
};

const submitCardViewCallback = async ({ ack, body, client, logger, retroApi }) => {
  try {
    await ack();

    const metadata = JSON.parse(body.view.private_metadata);
    const category = getSelectedValue(body.view, 'card_category');
    const text = getInputValue(body.view, 'card_text').trim();

    if (!category || !text) {
      throw new Error('Card submission is incomplete');
    }

    await retroApi.submitCard(metadata.retroId, {
      category,
      text,
      submittedBy: body.user.id,
      anonymous: true,
    });

    await notifyUserEphemerally({
      client,
      channelId: metadata.channelId,
      logger,
      userId: body.user.id,
      text: 'Your anonymous card was submitted.',
    });
  } catch (error) {
    logger.error(error);
    const metadata = JSON.parse(body.view.private_metadata);
    await notifyUserEphemerally({
      client,
      channelId: metadata.channelId,
      logger,
      userId: body.user.id,
      text: 'Your card could not be submitted. Please try again.',
    });
  }
};

const registerRetroViewCallbacks = (app, dependencies) => {
  app.view(PREPARE_VIEW_ID, (args) => prepareRetroViewCallback({ ...args, ...dependencies }));
  app.view(SUBMIT_CARD_VIEW_ID, (args) => submitCardViewCallback({ ...args, ...dependencies }));
};

export {
  getInputValue,
  getSelectedConversation,
  getSelectedValue,
  prepareRetroViewCallback,
  registerRetroViewCallbacks,
  submitCardViewCallback,
};
