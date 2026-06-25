import API from './axios';

/**
 * Sends a chat message along with conversation history to the AI backend.
 * @param {string} message - The current user prompt.
 * @param {Array} history - Array of previous messages formatted as [{ role: 'user'|'model', message: string }].
 * @returns {Promise} Axios promise resolving to the API response.
 */
export const sendChatMessage = (message, history = []) => {
  return API.post('/ai/chat', { message, history });
};
