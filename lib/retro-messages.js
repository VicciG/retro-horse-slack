const retroValue = ({ retroId, channelId, style }) => JSON.stringify({ retroId, channelId, style });

const createRetroAnnouncement = ({ retroId, channelId, date, theme, style, styleValue = style }) => ({
  text: `Retro ride planned for ${date}. Add an anonymous card before it begins.`,
  blocks: [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Retro ride planned for ${date}*\nTheme: *${theme}*\nStyle: *${style}*\nCards are anonymous and will be shown when the ride begins.`,
      },
    },
    {
      type: 'actions',
      block_id: 'retro_actions',
      elements: [
        {
          type: 'button',
          action_id: 'retro_submit_card',
          text: {
            type: 'plain_text',
            text: 'Add a card',
          },
          value: retroValue({ retroId, channelId, style: styleValue }),
          style: 'primary',
        },
        {
          type: 'button',
          action_id: 'retro_begin',
          text: {
            type: 'plain_text',
            text: 'Start the ride',
          },
          value: retroValue({ retroId, channelId, style: styleValue }),
        },
      ],
    },
  ],
});

const createRetroStartedMessage = ({ url, date }) => ({
  text: `The retro ride is ready: ${url}`,
  blocks: [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `The retro ride for *${date}* is ready. All submitted cards are now available.`,
      },
      accessory: {
        type: 'button',
        action_id: 'retro_web_link',
        text: {
          type: 'plain_text',
          text: 'Ride into retro',
        },
        url,
        accessibility_label: 'Ride into the retro web application',
      },
    },
  ],
});

const createCanvasFailureMessage = ({ filename }) => ({
  text: `Canvas export hit a fence. A Markdown export is available: ${filename}`,
  blocks: [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `Canvas export hit a fence. A downloadable Markdown export has been shared in this channel as *${filename}*.`,
      },
    },
  ],
});

export { createCanvasFailureMessage, createRetroAnnouncement, createRetroStartedMessage };
