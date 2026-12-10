import assert from 'node:assert';
import { it, mock } from 'node:test';
import { register } from '../../listeners/commands/index.js';

it('registers production and local development commands', () => {
  const app = {
    command: mock.fn(),
  };

  register(app);

  assert.deepEqual(
    app.command.mock.calls.map((call) => call.arguments[0]),
    ['/retro', '/retro-dev'],
  );
});
