import * as actions from './actions/index.js';
import * as commands from './commands/index.js';
import * as views from './views/index.js';

export const registerListeners = (app, dependencies) => {
  actions.register(app, dependencies);
  commands.register(app);
  views.register(app, dependencies);
};
