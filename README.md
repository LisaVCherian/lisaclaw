# LisaClaw web chat

A one-page chat site for LisaClaw (Lisa V Cherian's agent on Lyzr Agent Studio), ready for Vercel.

- `index.html`: the chat page
- `api/chat.js`: a small server function that calls Lyzr with your API key. The key never reaches the browser, and only LisaClaw's answer is sent back (never your knowledge-base text).

## Deploy (about 5 minutes, no coding)

1. Go to https://github.com/new and create a **private** repo called `lisaclaw`.
2. On the empty repo page, click **uploading an existing file**. Drag in `index.html`, `vercel.json`, `package.json`, `README.md` and the whole `api` folder. Then click **Commit changes**.
3. Go to https://vercel.com/new, sign in with GitHub, and **Import** the `lisaclaw` repo.
4. Before clicking Deploy, open **Environment Variables** and add these three:

   | Name | Value |
   |---|---|
   | `LYZR_API_KEY` | your `agk_...` key (paste it here only, nowhere else) |
   | `LYZR_AGENT_ID` | `6b1519e61cd5d8447f6065fe` |
   | `LYZR_USER_ID` | `lisaviju@gmail.com` |

5. Click **Deploy**. You get a link like `lisaclaw.vercel.app`.
6. Test it in an incognito window: ask two or three questions, including the hot chip.

If you change a variable later: Project → Settings → Environment Variables, edit it, then Deployments → ⋯ → **Redeploy**.

To change the link name: Project → Settings → Domains → edit to e.g. `lisaclaw.vercel.app` (if it's free).

## Safety notes

- Never put the key in `index.html` or any file in GitHub.
- Each visitor gets up to 30 messages an hour (best effort) and 500 characters per message, so nobody can drain your Lyzr credits quickly.
- If the key ever leaks, delete it in Lyzr (Settings → API Keys), create a new one, update `LYZR_API_KEY` in Vercel and redeploy.
