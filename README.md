# 🧧 HuatBoHuat - 新年偏财运测算

A Chinese New Year fortune-telling app for predicting windfall luck (偏财运).

## Tech Stack

- **Framework**: Next.js 15.1
- **Hosting**: Cloudflare Pages
- **AI**: OpenAI GPT-4o-mini

## Local Development

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment variables:
   ```bash
   cp env.example .env.local
   ```
4. Add your OpenAI API key to `.env.local`
5. Run the development server:
   ```bash
   npm run dev
   ```
6. Open [http://localhost:3000](http://localhost:3000)

## Deploy to Cloudflare Pages

### Option 1: Via Cloudflare Dashboard (Recommended)

1. Push your code to GitHub
2. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/) → Pages
3. Click "Create a project" → "Connect to Git"
4. Select your GitHub repository
5. Configure build settings:
   - **Framework preset**: Next.js
   - **Build command**: `npx @cloudflare/next-on-pages`
   - **Build output directory**: `.vercel/output/static`
6. Add environment variable:
   - `OPENAI_API_KEY` = your OpenAI API key
7. Click "Save and Deploy"

### Option 2: Via Wrangler CLI

1. Build the project:
   ```bash
   npm run pages:build
   ```
2. Deploy:
   ```bash
   npm run pages:deploy
   ```
3. Set environment variable in Cloudflare Dashboard:
   - Go to your Pages project → Settings → Environment variables
   - Add `OPENAI_API_KEY`

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | Your OpenAI API key | Yes |

⚠️ **Important**: Never commit your API key to the repository. Set it in Cloudflare Dashboard.

## Project Structure

```
├── app/
│   ├── api/
│   │   └── analyze/
│   │       └── route.ts    # Edge API route for fortune analysis
│   ├── globals.css         # Styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Main page component
├── wrangler.toml           # Cloudflare configuration
└── next.config.ts          # Next.js configuration
```
