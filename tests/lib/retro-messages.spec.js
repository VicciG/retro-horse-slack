import assert from 'node:assert';
import { it } from 'node:test';
import { createRetroAnnouncement } from '../../lib/retro-messages.js';

it('keeps the style value in retro action metadata', () => {
  const message = createRetroAnnouncement({
    retroId: 'retro-1',
    channelId: 'C123',
    date: '2026-12-18',
    theme: 'Christmas',
    style: 'Liked / Learned / Lacked',
    styleValue: 'liked-learned-lacked',
  });

  const submitAction = message.blocks[1].elements[0];

  assert.equal(JSON.parse(submitAction.value).style, 'liked-learned-lacked');
  assert.match(message.blocks[0].text.text, /Liked \/ Learned \/ Lacked/);
});
