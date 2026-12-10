import { retroCommandCallback } from './retro-command.js';

export const register = (app) => {
  app.command('/retro', retroCommandCallback);
  app.command('/retro-dev', retroCommandCallback);
};
