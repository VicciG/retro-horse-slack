const retroValue = ({ retroId, channelId, style }) => JSON.stringify({ retroId, channelId, style });

const createRetroAnnouncement = ({ retroId, channelId, date, theme, style, styleValue = style }) => ({
  text: `Retro planned for ${date}. Submit an anonymous card before it begins.`,
  blocks: [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Retro planned for ${date}*\nTheme: *${theme}*\nStyle: *${style}*\nCards are anonymous and will be shown when the retro begins.`,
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
            text: 'Submit a card',
          },
          value: retroValue({ retroId, channelId, style: styleValue }),
          style: 'primary',
        },
        {
          type: 'button',
          action_id: 'retro_begin',
          text: {
            type: 'plain_text',
            text: 'Begin retro',
          },
          value: retroValue({ retroId, channelId, style: styleValue }),
        },
      ],
    },
  ],
});

const createRetroStartedMessage = ({ url, date }) => ({
  text: `The retro is ready: ${url}`,
  blocks: [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `The retro for *${date}* is ready. All submitted cards are now available.`,
      },
      accessory: {
        type: 'button',
        action_id: 'retro_web_link',
        text: {
          type: 'plain_text',
          text: 'Open retro',
        },
        url,
        accessibility_label: 'Open the retro in the web application',
      },
    },
  ],
});

const createCanvasFailureMessage = ({ filename }) => ({
  text: `Canvas export failed. A Markdown export is available: ${filename}`,
  blocks: [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `Canvas export failed. A downloadable Markdown export has been shared in this channel as *${filename}*.`,
      },
    },
  ],
});

export { createCanvasFailureMessage, createRetroAnnouncement, createRetroStartedMessage };
