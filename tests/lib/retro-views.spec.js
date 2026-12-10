import assert from 'node:assert';
import { describe, it } from 'node:test';
import { createPrepareView, createSubmitCardView } from '../../lib/retro-views.js';

describe('retro views', () => {
  it('creates a prepare view for the current channel', () => {
    const view = createPrepareView({ initialChannel: 'C123', initialTeam: 'T123' });

    assert.equal(view.callback_id, 'retro_prepare_view');
    assert.equal(view.title.text, 'Saddle up a retro');
    assert.equal(view.submit.text, 'Saddle up');
    assert.equal(view.blocks[0].hint.text, 'RetroHorse must be a member of this channel to join the ride.');
    assert.equal(view.blocks[0].element.initial_conversation, 'C123');
    assert.equal(view.blocks[2].element.initial_option.value, 'liked-learned-lacked-longed');
    assert.equal(view.blocks.length, 4);
    assert.equal(JSON.parse(view.private_metadata).sourceTeamId, 'T123');
  });

  it('creates card categories for the selected style', () => {
    const view = createSubmitCardView({
      retroId: 'retro-1',
      channelId: 'C123',
      style: 'liked-learned-lacked-longed',
    });

    assert.deepEqual(
      view.blocks[0].element.options.map((option) => option.value),
      ['liked', 'learned', 'lacked', 'longed', 'shout-outs'],
    );
    assert.equal(JSON.parse(view.private_metadata).retroId, 'retro-1');
  });

  it('supports the displayed style label in existing action metadata', () => {
    const view = createSubmitCardView({
      retroId: 'retro-1',
      channelId: 'C123',
      style: 'Liked, Learned, Lacked, Longed for',
    });

    assert.deepEqual(
      view.blocks[0].element.options.map((option) => option.value),
      ['liked', 'learned', 'lacked', 'longed', 'shout-outs'],
    );
  });

  it('creates card categories for the Starfish style', () => {
    const view = createSubmitCardView({
      retroId: 'retro-1',
      channelId: 'C123',
      style: 'starfish',
    });

    assert.deepEqual(
      view.blocks[0].element.options.map((option) => option.value),
      ['more-of', 'keep-doing', 'start-doing', 'stop-doing', 'less-of'],
    );
  });

  it('creates card categories for the What Went Well style', () => {
    const view = createSubmitCardView({
      retroId: 'retro-1',
      channelId: 'C123',
      style: 'what-went-well',
    });

    assert.deepEqual(
      view.blocks[0].element.options.map((option) => option.value),
      ['went-well', 'not-so-well', 'blockers', 'wished-we-had', 'shout-outs'],
    );
  });
});
