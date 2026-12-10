import { getCategories, RETRO_STYLES, RETRO_THEMES, toOptions } from './retro-options.js';

const PREPARE_VIEW_ID = 'retro_prepare_view';
const SUBMIT_CARD_VIEW_ID = 'retro_submit_card_view';

const createMetadata = (metadata) => JSON.stringify(metadata);

const createPrepareView = ({ initialChannel, initialTeam } = {}) => ({
  type: 'modal',
  callback_id: PREPARE_VIEW_ID,
  private_metadata: createMetadata({
    sourceChannelId: initialChannel,
    sourceTeamId: initialTeam,
  }),
  title: {
    type: 'plain_text',
    text: 'Saddle up a retro',
  },
  submit: {
    type: 'plain_text',
    text: 'Saddle up',
  },
  close: {
    type: 'plain_text',
    text: 'Cancel',
  },
  blocks: [
    {
      type: 'input',
      block_id: 'retro_channel',
      label: {
        type: 'plain_text',
        text: 'Team channel',
      },
      hint: {
        type: 'plain_text',
        text: 'RetroHorse must be a member of this channel to join the ride.',
      },
      element: {
        type: 'conversations_select',
        action_id: 'value',
        default_to_current_conversation: true,
        initial_conversation: initialChannel,
        placeholder: {
          type: 'plain_text',
          text: 'Select a channel',
        },
        filter: {
          include: ['public', 'private'],
        },
      },
    },
    {
      type: 'input',
      block_id: 'retro_date',
      label: {
        type: 'plain_text',
        text: 'Retro date',
      },
      element: {
        type: 'datepicker',
        action_id: 'value',
        placeholder: {
          type: 'plain_text',
          text: 'Select a date',
        },
      },
    },
    {
      type: 'input',
      block_id: 'retro_style',
      label: {
        type: 'plain_text',
        text: 'Retro style',
      },
      element: {
        type: 'static_select',
        action_id: 'value',
        options: toOptions(RETRO_STYLES),
        initial_option: toOptions(RETRO_STYLES)[0],
      },
    },
    {
      type: 'input',
      block_id: 'retro_theme',
      label: {
        type: 'plain_text',
        text: 'Theme',
      },
      element: {
        type: 'static_select',
        action_id: 'value',
        options: toOptions(RETRO_THEMES),
        initial_option: toOptions(RETRO_THEMES)[0],
      },
    },
  ],
});

const createSubmitCardView = ({ retroId, channelId, style }) => {
  const categories = getCategories(style);

  return {
    type: 'modal',
    callback_id: SUBMIT_CARD_VIEW_ID,
    private_metadata: createMetadata({ retroId, channelId, style }),
    title: {
      type: 'plain_text',
      text: 'Submit a card',
    },
    submit: {
      type: 'plain_text',
      text: 'Add card',
    },
    close: {
      type: 'plain_text',
      text: 'Cancel',
    },
    blocks: [
      {
        type: 'input',
        block_id: 'card_category',
        label: {
          type: 'plain_text',
          text: 'Category',
        },
        element: {
          type: 'static_select',
          action_id: 'value',
          options: toOptions(categories),
          placeholder: {
            type: 'plain_text',
            text: 'Select a category',
          },
        },
      },
      {
        type: 'input',
        block_id: 'card_text',
        label: {
          type: 'plain_text',
          text: 'Your card',
        },
        element: {
          type: 'plain_text_input',
          action_id: 'value',
          multiline: true,
          min_length: 1,
          max_length: 2000,
          placeholder: {
            type: 'plain_text',
            text: 'What would you like the team to discuss?',
          },
        },
      },
    ],
  };
};

export { createPrepareView, createSubmitCardView, PREPARE_VIEW_ID, SUBMIT_CARD_VIEW_ID };
