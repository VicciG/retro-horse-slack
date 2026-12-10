import { createServer } from 'node:http';
import { exportRetro } from './internal-export.js';

const readRequestBody = async (request) => {
  const chunks = [];
  let length = 0;

  for await (const chunk of request) {
    length += chunk.length;
    if (length > 1024 * 1024) {
      throw new Error('Request body is too large');
    }
    chunks.push(chunk);
  }

  if (chunks.length === 0) return {};

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch (error) {
    throw new Error('Request body is invalid JSON', { cause: error });
  }
};

const sendJson = (response, statusCode, body) => {
  response.writeHead(statusCode, { 'content-type': 'application/json' });
  response.end(JSON.stringify(body));
};

const createInternalServer = ({ client, logger, retroApi, token, port = 0, host = '0.0.0.0' }) => {
  if (!token) {
    throw new Error('RETRO_INTERNAL_API_TOKEN is required');
  }

  const server = createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const match = url.pathname.match(/^\/internal\/retros\/([^/]+)\/export$/);

    if (request.method !== 'POST' || !match) {
      sendJson(response, 404, { error: 'not_found' });
      return;
    }

    if (request.headers.authorization !== `Bearer ${token}`) {
      sendJson(response, 401, { error: 'unauthorised' });
      return;
    }

    try {
      await readRequestBody(request);
      const result = await exportRetro({
        client,
        retroApi,
        retroId: decodeURIComponent(match[1]),
      });
      sendJson(response, 200, result);
    } catch (error) {
      logger?.error(error);
      sendJson(response, 502, {
        error: 'export_failed',
        message: 'Retro export failed',
      });
    }
  });

  return {
    listen() {
      return new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(port, host, () => resolve(server));
      });
    },
    close() {
      return new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    },
    address() {
      return server.address();
    },
  };
};

export { createInternalServer, readRequestBody };
