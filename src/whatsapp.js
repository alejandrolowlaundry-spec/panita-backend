/**
 * WhatsApp Cloud API helper
 * Sends text messages back to users via /messages endpoint
 */

const axios = require("axios");

const WA_API_URL = "https://graph.facebook.com/v19.0";

/**
 * Send a text message to a WhatsApp user
 * @param {string} to   - Recipient phone number (e.g. "584121234567")
 * @param {string} text - Message text to send
 */
async function sendMessage(to, text) {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token         = process.env.WHATSAPP_ACCESS_TOKEN;

  const payload = {
    messaging_product: "whatsapp",
    recipient_type:    "individual",
    to,
    type: "text",
    text: { body: text },
  };

  try {
    const res = await axios.post(
      `${WA_API_URL}/${phoneNumberId}/messages`,
      payload,
      {
        headers: {
          Authorization:  `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
    console.log(`[WA] Message sent to ${to} — message ID: ${res.data?.messages?.[0]?.id}`);
    return res.data;
  } catch (err) {
    const detail = err.response?.data || err.message;
    console.error(`[WA] Failed to send message to ${to}:`, JSON.stringify(detail));
    throw err;
  }
}

/**
 * Mark a message as read (shows double blue ticks)
 * @param {string} messageId - The WA message ID to mark as read
 */
async function markAsRead(messageId) {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token         = process.env.WHATSAPP_ACCESS_TOKEN;

  try {
    await axios.post(
      `${WA_API_URL}/${phoneNumberId}/messages`,
      { messaging_product: "whatsapp", status: "read", message_id: messageId },
      { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
    );
  } catch {
    // Non-critical — don't throw
  }
}

module.exports = { sendMessage, markAsRead };
