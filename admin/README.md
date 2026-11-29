# Admin portal

A private dashboard for the portfolio's numbers: page visits, enquiries, WhatsApp taps, button presses, ad campaigns, referrers, countries and devices. It reads them from GoatCounter on the server, behind a password.

It's a separate app from the portfolio. The portfolio stays a static site with nothing private in it; this app holds the GoatCounter API key and the password, and only its server ever sees them.

## Settings

Four environment variables, all server-only. `.env.example` describes each one.

| Variable | What to put |
|---|---|
| `ADMIN_PASSWORD` | The password you'll sign in with. At least 12 characters; a long passphrase is best. |
| `SESSION_SECRET` | At least 32 random characters. Generate one with `openssl rand -base64 32`. |
| `GOATCOUNTER_URL` | `https://aakash.goatcounter.com` |
| `GOATCOUNTER_API_KEY` | In GoatCounter: your name in the top menu → **API** → **New API key**, with only **Read statistics** ticked. |

Until all four are set, the portal stays locked and lists what's missing.

## Run it on your Mac

```bash
cd admin
npm install
# fill in ADMIN_PASSWORD and GOATCOUNTER_API_KEY in admin/.env.local
npm run dev
```

Then open http://localhost:3001.

## Put it online (Vercel)

1. In Vercel, **Add New → Project**, and import the same GitHub repo again.
2. Set **Root Directory** to `admin`. Vercel detects Next.js.
3. Add the four environment variables. Use a **new** `SESSION_SECRET` there, not the one from your Mac.
4. Deploy. You'll get an address like `your-project-admin.vercel.app`; bookmark it.

The portfolio project is unaffected: it keeps building from the repo root.

## How it's secured

- **Password check on the server.** The comparison takes the same time whatever is typed, so timing gives nothing away.
- **Wrong passwords slow down.** Five wrong tries from one address lock it out for 15 minutes. That count lives in the server's memory, so it resets when Vercel starts a fresh instance; the real protection is a long password.
- **Signed session cookie.** Sign-in lasts 12 hours. The cookie is httpOnly, Secure and SameSite=Strict, and it's signed with `SESSION_SECRET`. Changing the password signs everyone out.
- **Secrets stay on the server.** The API key, password and secret never reach the browser. The key only needs read access, so even if it leaked it couldn't change anything.
- **A private page.** It's never indexed by search engines, can't be put inside another site's frame, doesn't send its address to sites you click through to, and isn't cached.
- **Stays inside GoatCounter's limit.** Requests are spaced to stay within 4 per second, and results are cached for a minute.

What it doesn't have: accounts for several people, two-factor sign-in, or a record of who signed in. For a one-person dashboard, a long unique password is the main thing. If you ever share it with others, consider putting it behind Vercel's own password protection as well.

## What the numbers mean

GoatCounter counts without cookies and keeps no personal details, so these are counts, not identities. "Page visits" counts each page someone opens. "Enquiries sent" counts forms that opened WhatsApp or email; WhatsApp still needs the visitor to press send. Ad impressions and reach exist only in Meta Ads Manager; the portal shows the visits and enquiries each campaign brought in.
