require("dotenv").config();
const express = require("express");
const webhookRouter = require("./src/webhook");

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/webhook", webhookRouter);

// Health check
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "Panita Backend",
    version: "1.0.0",
  });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, "0.0.0.0", () => {
  console.log("─────────────────────────────────────────");
  console.log(`  Panita Backend running on port ${PORT}`);
  console.log(`  Webhook URL: http://localhost:${PORT}/webhook`);
  console.log("─────────────────────────────────────────");

  // Validate required env vars on startup
  const required = [
    "OPENAI_API_KEY",
    "WHATSAPP_ACCESS_TOKEN",
    "WHATSAPP_PHONE_NUMBER_ID",
    "WHATSAPP_VERIFY_TOKEN",
  ];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length > 0) {
    console.warn("⚠️  Missing env variables:", missing.join(", "));
    console.warn("   Copy .env.example to .env and fill in your keys.");
  } else {
    console.log("  ✓ All environment variables set");
  }
});
