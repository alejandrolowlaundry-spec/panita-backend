# Panita Backend — Deploy Guide

## Local Setup

```bash
cd panita-backend
npm install
cp .env.example .env
# Fill in your keys in .env
npm run dev       # development (auto-restart)
npm start         # production
```

## Environment Variables

| Variable | Where to get it |
|---|---|
| `ANTHROPIC_API_KEY` | console.anthropic.com |
| `WHATSAPP_ACCESS_TOKEN` | Meta Developer Console → App → WhatsApp → API Setup → Permanent Token |
| `WHATSAPP_PHONE_NUMBER_ID` | Meta Developer Console → App → WhatsApp → API Setup → Phone Number ID |
| `WHATSAPP_VERIFY_TOKEN` | Any secret string you choose (e.g. `panita_secret_2026`) |

---

## Meta WhatsApp Setup

### 1. Create a Meta App
1. Go to **developers.facebook.com**
2. Create a new app → Business type
3. Add **WhatsApp** product

### 2. Get your credentials
- **Phone Number ID** → WhatsApp → API Setup → Phone number dropdown → copy ID
- **Access Token** → Generate a permanent token (System User in Business Manager)
- Paste both into your `.env`

### 3. Configure the Webhook
Your server needs a **public HTTPS URL**.

**For testing locally** use ngrok:
```bash
npx ngrok http 3000
# Copy the https URL e.g. https://abc123.ngrok.io
```

In Meta Developer Console:
1. WhatsApp → Configuration → Webhook
2. **Callback URL**: `https://your-url.com/webhook`
3. **Verify Token**: same value as `WHATSAPP_VERIFY_TOKEN` in your `.env`
4. Click **Verify and Save**
5. Subscribe to **messages** field

---

## Deploy on VPS (Ubuntu)

```bash
# Upload project
scp -r panita-backend user@your-vps:/home/user/

# SSH in
ssh user@your-vps
cd panita-backend
npm install
cp .env.example .env && nano .env

# Install PM2 for process management
npm install -g pm2
pm2 start index.js --name panita-backend
pm2 save
pm2 startup   # auto-start on reboot
```

### Nginx reverse proxy (HTTPS required by Meta)
```nginx
server {
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Get free SSL with Certbot
sudo certbot --nginx -d your-domain.com
```

---

## How it Works

```
User sends WhatsApp message
        ↓
Meta sends POST to /webhook
        ↓
webhook.js extracts phone + text
        ↓
ai.js sends message to Claude (with conversation history)
        ↓
Claude generates reply in Spanish (Panita persona)
        ↓
whatsapp.js sends reply back to user
        ↓
User receives response in WhatsApp
```

## File Structure

```
panita-backend/
├── index.js          # Express app + server startup
├── src/
│   ├── webhook.js    # GET (verification) + POST (receive messages)
│   ├── ai.js         # Claude API — generates Panita replies
│   ├── whatsapp.js   # WhatsApp Cloud API — send messages
│   └── session.js    # Conversation history per user (in-memory)
├── .env.example
├── package.json
└── deploy.md
```
