/**
 * WhatsApp Cloud API webhook router
 *
 * GET  /webhook  → Meta verification challenge
 * POST /webhook  → Receive incoming messages → AI → reply
 */

const express  = require("express");
const { generateReply } = require("./ai");
const { sendMessage, markAsRead } = require("./whatsapp");

const router = express.Router();

// ── GET /webhook — Meta verification ──────────────────────────────────────────
router.get("/", (req, res) => {
  const mode      = req.query["hub.mode"];
  const token     = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  console.log("[Webhook] Verification request received");

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log("[Webhook] ✓ Verified successfully");
    return res.status(200).send(challenge);
  }

  console.warn("[Webhook] ✗ Verification failed — token mismatch");
  return res.sendStatus(403);
});

// ── POST /webhook — Receive messages ──────────────────────────────────────────
router.post("/", async (req, res) => {
  // Always respond 200 immediately so Meta doesn't retry
  res.sendStatus(200);

  try {
    const body = req.body;

    // Validate it's a WhatsApp message event
    if (body.object !== "whatsapp_business_account") return;

    const entry   = body.entry?.[0];
    const changes = entry?.changes?.[0];
    const value   = changes?.value;

    // Skip status updates (delivered, read, etc.)
    if (value?.statuses) return;

    const messages = value?.messages;
    if (!messages || messages.length === 0) return;

    const msg   = messages[0];
    const phone = msg.from;           // sender's phone number
    const msgId = msg.id;

    // Only handle text messages for now
    if (msg.type !== "text") {
      console.log(`[Webhook] Ignored non-text message type: ${msg.type} from ${phone}`);
      await sendMessage(phone, "Hola! Por ahora solo puedo leer mensajes de texto. ¿En qué te puedo ayudar? 😊");
      return;
    }

    const userText = msg.text?.body?.trim();
    if (!userText) return;

    console.log(`[Webhook] Message from ${phone}: "${userText}"`);

    // Mark as read
    await markAsRead(msgId);

    // Generate AI reply
    const reply = await generateReply(phone, userText);
    console.log(`[Webhook] Reply to ${phone}: "${reply}"`);

    // Send reply back via WhatsApp
    await sendMessage(phone, reply);

  } catch (err) {
    console.error("[Webhook] Unhandled error:", err.message);
  }
});

module.exports = router;
