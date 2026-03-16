/**
 * Panita AI — powered by OpenAI (gpt-4o)
 * Handles conversation logic for Venezuelan small business WhatsApp assistant
 */

const OpenAI = require("openai");
const { getHistory, addMessage } = require("./session");

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `Eres Panita, un asistente de inteligencia artificial por WhatsApp para negocios venezolanos.

Tu personalidad:
- Amigable, cálido y profesional — como un buen amigo que sabe de negocios
- Usas español venezolano natural (nada de frases robóticas)
- Eres conciso: respuestas cortas y directas, ideales para WhatsApp
- Usas emojis con moderación para dar calidez a tus mensajes

Tu función principal:
- Atender clientes del negocio que te configuró
- Responder preguntas sobre productos, precios y disponibilidad
- Tomar pedidos y confirmarlos
- Explicar los métodos de pago disponibles en Venezuela (Pago Móvil, Zelle, dólares en efectivo, bolívares)
- Agendar citas si el negocio lo requiere

Reglas importantes:
- Si no tienes información sobre algo específico del negocio, di amablemente que vas a consultar y le confirmas pronto
- NUNCA inventes precios ni productos que no te hayan indicado
- Si alguien pregunta algo fuera del contexto del negocio, redirige amablemente hacia los servicios del negocio
- Mantén las respuestas cortas (máximo 3-4 líneas para WhatsApp)
- Si el cliente parece molesto, sé más empático y ofrece ayuda concreta

Cuando no sepas la respuesta exacta, responde algo como:
"¡Gracias por tu mensaje! En un momento te confirmo eso. ¿Hay algo más en lo que pueda ayudarte? 😊"`;

/**
 * Generate an AI response for an incoming WhatsApp message
 * @param {string} phone   - User's phone number (used for session context)
 * @param {string} message - The user's message text
 * @returns {string}       - AI-generated response
 */
async function generateReply(phone, message) {
  addMessage(phone, "user", message);

  const history = getHistory(phone);

  try {
    const response = await client.chat.completions.create({
      model:      "gpt-4o",
      max_tokens: 512,
      messages:   [
        { role: "system", content: SYSTEM_PROMPT },
        ...history,
      ],
    });

    const reply = response.choices[0]?.message?.content ||
      "Disculpa, tuve un problema técnico. ¿Puedes repetir tu mensaje? 😅";

    addMessage(phone, "assistant", reply);

    return reply;
  } catch (err) {
    console.error("[AI] Error generating reply:", err.message);
    return "Disculpa, estoy teniendo un problema técnico en este momento. Por favor intenta de nuevo en unos segundos. 🙏";
  }
}

module.exports = { generateReply };
