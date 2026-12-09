import { beginRetroActionCallback, submitCardActionCallback, webLinkActionCallback } from './retro-actions.js';

export const register = (app, dependencies) => {
  app.action('retro_submit_card', submitCardActionCallback);
  app.action('retro_begin', (args) => beginRetroActionCallback({ ...args, ...dependencies }));
  app.action('retro_web_link', webLinkActionCallback);
};
