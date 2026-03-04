# Claude Chatbot

A sleek AI chatbot powered by Claude (Anthropic), built with Next.js and deployable to Vercel for free.

---

## Step 1 — Get your Anthropic API Key (free to start)

1. Go to **https://console.anthropic.com**
2. Sign up or log in
3. Navigate to **Settings → API Keys**
4. Click **Create Key**, name it anything, copy it

> Anthropic gives free credits when you sign up. No credit card required initially.

---

## Step 2 — Run locally

```bash
# Install dependencies
npm install

# Create your env file
cp .env.local.example .env.local

# Paste your API key into .env.local
# ANTHROPIC_API_KEY=sk-ant-...

# Start the dev server
npm run dev
```

Open **http://localhost:3000** — your chatbot is running!

---

## Step 3 — Deploy to Vercel (free)

### Option A: Via GitHub (recommended)

1. Push this folder to a GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   # Create a repo on github.com, then:
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

2. Go to **https://vercel.com** → Sign up with GitHub (free)

3. Click **"Add New Project"** → Import your GitHub repo

4. Before deploying, add your environment variable:
   - Click **"Environment Variables"**
   - Name: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-...` (your key)

5. Click **Deploy** — done! You'll get a free `.vercel.app` URL.

### Option B: Via Vercel CLI

```bash
npm i -g vercel
vercel
# Follow prompts, then add env var in Vercel dashboard
```

---

## Project Structure

```
├── app/
│   ├── page.js          # Chat UI
│   ├── layout.js        # Root layout
│   ├── globals.css      # Styles
│   └── api/chat/
│       └── route.js     # Claude API endpoint (streaming)
├── .env.local.example   # Env var template
└── package.json
```

---

## Customization

- **Change the AI personality**: Edit the `system` prompt in `app/api/chat/route.js`
- **Change the model**: Replace `claude-sonnet-4-20250514` with another Claude model
- **Change colors**: Edit CSS variables in `app/globals.css`
- **Change starter prompts**: Edit the `STARTERS` array in `app/page.js`
