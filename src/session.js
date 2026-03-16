/**
 * In-memory conversation history per user phone number.
 * Keeps the last N messages so Claude has context across turns.
 * For production, replace with Redis or a database.
 */

const MAX_HISTORY = 10; // messages per user to keep in context

const sessions = new Map(); // phone → [{ role, content }]

function getHistory(phone) {
  return sessions.get(phone) || [];
}

function addMessage(phone, role, content) {
  const history = sessions.get(phone) || [];
  history.push({ role, content });
  // Keep only last MAX_HISTORY messages
  if (history.length > MAX_HISTORY) {
    history.splice(0, history.length - MAX_HISTORY);
  }
  sessions.set(phone, history);
}

function clearHistory(phone) {
  sessions.delete(phone);
}

module.exports = { getHistory, addMessage, clearHistory };
