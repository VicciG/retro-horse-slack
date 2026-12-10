import { App, LogLevel } from '@slack/bolt';
import { config } from 'dotenv';
import { createInternalServer } from './lib/internal-server.js';
import { createRetroApiClient } from './lib/retro-api-client.js';
import { registerListeners } from './listeners/index.js';

config();

/** Initialization */
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN,
  logLevel: LogLevel.DEBUG,
  clientOptions: {
    slackApiUrl: process.env.SLACK_API_URL,
  },
});

const retroApi = createRetroApiClient();

/** Register Listeners */
registerListeners(app, { retroApi });

/** Start the Bolt App */
(async () => {
  try {
    await app.start();
    app.logger.info('⚡️ Bolt app is running!');

    if (process.env.RETRO_INTERNAL_API_TOKEN) {
      const internalApiPort = Number(process.env.PORT ?? process.env.RETRO_INTERNAL_API_PORT ?? 3001);
      const internalServer = createInternalServer({
        client: app.client,
        logger: app.logger,
        retroApi,
        token: process.env.RETRO_INTERNAL_API_TOKEN,
        port: internalApiPort,
      });
      await internalServer.listen();
      app.logger.info(`Retro internal API is running on port ${internalApiPort}`);
    }
  } catch (error) {
    app.logger.error('Failed to start the app', error);
  }
})();
