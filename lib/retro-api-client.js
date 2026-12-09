const createApiError = (message, status, details) => {
  const error = new Error(message);
  error.status = status;
  error.details = details;
  return error;
};

const createRetroApiClient = ({
  baseUrl = process.env.RETRO_API_BASE_URL,
  token = process.env.RETRO_API_TOKEN,
  fetchImplementation = globalThis.fetch,
} = {}) => {
  if (typeof fetchImplementation !== 'function') {
    throw new Error('A fetch implementation is required');
  }

  const request = async (path, { method = 'GET', body } = {}) => {
    if (!baseUrl) {
      throw new Error('RETRO_API_BASE_URL is not configured');
    }

    const response = await fetchImplementation(new URL(path, baseUrl), {
      method,
      headers: {
        accept: 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(body ? { 'content-type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const responseText = await response.text();
    let responseBody;

    try {
      responseBody = responseText ? JSON.parse(responseText) : undefined;
    } catch (error) {
      throw createApiError('Retro API returned invalid JSON', response.status, error);
    }

    if (!response.ok) {
      throw createApiError(`Retro API request failed with status ${response.status}`, response.status, responseBody);
    }

    return responseBody;
  };

  return {
    async findTeamCanvas(channelId) {
      try {
        return await request(`/team-channels/${encodeURIComponent(channelId)}/canvas`);
      } catch (error) {
        if (error.status === 404) return null;
        throw error;
      }
    },

    registerTeamCanvas({ channelId, canvasId, createdBy }) {
      return request(`/team-channels/${encodeURIComponent(channelId)}/canvas`, {
        method: 'POST',
        body: { channelId, canvasId, createdBy },
      });
    },

    createRetro(payload) {
      return request('/retros', {
        method: 'POST',
        body: payload,
      });
    },

    submitCard(retroId, payload) {
      return request(`/retros/${encodeURIComponent(retroId)}/cards`, {
        method: 'POST',
        body: payload,
      });
    },

    createSession(retroId, payload) {
      return request(`/retros/${encodeURIComponent(retroId)}/session`, {
        method: 'POST',
        body: payload,
      });
    },

    getExportData(retroId) {
      return request(`/retros/${encodeURIComponent(retroId)}/export`);
    },

    recordExportFailure(retroId, payload) {
      return request(`/retros/${encodeURIComponent(retroId)}/export-failure`, {
        method: 'POST',
        body: payload,
      });
    },
  };
};

export { createRetroApiClient };
