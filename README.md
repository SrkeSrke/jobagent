# JobAgent — Srđan Karalić
AI-powered job search agent built with Next.js + Claude API.

---

## Deploy to Vercel in ~10 minutes

### Step 1 — Get your Anthropic API key
1. Go to https://console.anthropic.com
2. Click **API Keys** → **Create Key**
3. Copy the key (starts with `sk-ant-...`)

### Step 2 — Put this folder on GitHub
1. Go to https://github.com/new and create a new **private** repository (name it `job-agent` or anything you like)
2. Download this project as a zip, unzip it
3. Open a terminal in the unzipped folder and run:
```
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

### Step 3 — Deploy on Vercel
1. Go to https://vercel.com and sign up (free) with your GitHub account
2. Click **Add New Project**
3. Import the repository you just created
4. Before clicking Deploy, click **Environment Variables** and add:
   - Name: `ANTHROPIC_API_KEY`
   - Value: your key from Step 1
5. Click **Deploy**

That's it! Vercel gives you a URL like `https://job-agent-xyz.vercel.app` — open it in any browser.

---

## Local development (optional)

```bash
npm install
# Create a .env.local file with:
# ANTHROPIC_API_KEY=sk-ant-...
npm run dev
# Open http://localhost:3000
```

---

## Features
- **Search** — AI web search for PM roles, scored by fit against your profile
- **Cover letter** — Personalized letters generated from your CV + job description
- **Tracker** — Track applications with status updates
- **Emails** — Draft follow-ups, thank-yous, networking emails + send via Gmail
- **Profile** — Your candidate profile always visible

## Security
Your API key is stored as a Vercel environment variable — it never touches the browser.
All Claude API calls go through `/api/claude` (server-side).
