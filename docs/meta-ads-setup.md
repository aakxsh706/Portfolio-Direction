# Meta Ads setup

The site is plain static files. Everything here is switched on with environment variables, and anything you leave empty stays off. Meta's menus change often, so if a label differs, look for the closest match.

## 1. Settings you need to provide

Add these in Vercel under Project > Settings > Environment Variables, then redeploy. They are built into the page, so a new value needs a new deployment.

| Variable | Where it comes from | Without it |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Your live address, e.g. `https://yourdomain.com` | Vercel's production address is used, or localhost elsewhere |
| `NEXT_PUBLIC_ENQUIRY_ENDPOINT` | Your form service's URL (section 2) | The form opens a filled-in email instead |
| `NEXT_PUBLIC_META_PIXEL_ID` | Events Manager (section 4) | No Pixel and no cookie banner |
| `NEXT_PUBLIC_META_DOMAIN_VERIFICATION` | Business Settings (section 5) | No verification tag |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Your WhatsApp number with country code | WhatsApp buttons stay hidden, and enquiries don't go to WhatsApp |
| `NEXT_PUBLIC_GOATCOUNTER_URL` | Your GoatCounter address (see "Visitor numbers" below) | Visits aren't counted |

Never put an access token or password in a `NEXT_PUBLIC_` variable, because it becomes public.

## 2. Enquiry form

1. Create a form at a service that accepts JSON posts from a website, such as [Formspree](https://formspree.io), and check its current plan limits.
2. Set `NEXT_PUBLIC_ENQUIRY_ENDPOINT` to the form's URL, e.g. `https://formspree.io/f/your-form-id`.
3. Redeploy and send yourself one real test enquiry.

The form sends `name`, `email`, `company`, `service`, `message`, `budget`, `timeline`, the UTM fields, `landing_page` and `event_id`. It uses Formspree's `_gotcha` spam trap and `_subject` field. A service with different field rules, such as one that requires an access key, needs a small change in `src/components/ui/EnquiryForm.tsx`.

### Enquiries on WhatsApp

With a WhatsApp number set, the form opens WhatsApp with the whole enquiry filled in. **The visitor has to press send**, and a website can't do that for them. If the form service is also set, you get an email copy even when they don't press send, so use both. `Lead` is only reported when the form service confirms.

Getting enquiries on WhatsApp with no action from the visitor needs the WhatsApp Business Platform and a small server to hold its access token, which this static site doesn't have.

### Visitor numbers

1. Create a free site at [GoatCounter](https://www.goatcounter.com), and set `NEXT_PUBLIC_GOATCOUNTER_URL` to its address.
2. Redeploy, then see visits, pages, countries, devices, referrers and campaigns on your GoatCounter dashboard. Only you can see this.
3. To show "1,234 visits so far" in the site's footer, turn on "Allow adding visitor counts on your website" in GoatCounter's settings. It stays hidden while that's off.

It shows numbers, not names. Visits from localhost aren't counted, and the public number can lag by up to four hours.

### Your admin dashboard

GoatCounter's own dashboard shows everything below: log in at your GoatCounter address. There's also a custom admin portal in [`admin/`](../admin/README.md), in the portfolio's design, that shows the same numbers behind your own password. Both are private, and nothing about them lives in the public site.

| What | Where in GoatCounter |
|---|---|
| Views and unique visitors, per day | The main chart |
| Which pages, and which landing pages | The page list |
| Where visitors came from | Referrers, and "Campaigns" for your `utm_campaign` links |
| Countries, devices, browsers, screen sizes | The panels under the chart |
| Enquiries and taps | Events, listed with the pages. Each is named by what happened, where, and the campaign |

The events you'll see:

- **WhatsApp tap**, **Email tap**, **Phone tap**: someone pressed a contact link.
- **Enquiry form → WhatsApp** (or **→ Email draft**): someone filled in the form and it opened WhatsApp or their email for them. WhatsApp still needs them to press send, so this counts attempts, not delivered messages.
- **Enquiry delivered**: the form service confirmed it received the enquiry. Only appears once the form service is set up.
- **Button: Hire me**, **Button: Request a quote** and so on: someone pressed a button that leads to the form.

For example, `Enquiry form → WhatsApp · landing · campaign diwali-offer` is a form sent from a landing page by someone who came from the `diwali-offer` ad. Events carry only the action, the place and the campaign, never what anyone typed.

**Ad impressions** (how often Meta showed your ads, the reach and cost) exist only inside Meta, so you see them in [Meta Ads Manager](https://adsmanager.facebook.com). Use the same `utm_campaign` name in the ad's link, and GoatCounter will show the visits and enquiries each ad brought in.

## 3. Deploying

1. Push this repo to GitHub.
2. In Vercel, import the repo. It should detect Next.js.
3. Add the variables from section 1 and deploy.
4. Add your domain under Settings > Domains, set `NEXT_PUBLIC_SITE_URL` to it, and redeploy.
5. Check that `/sitemap.xml` and `/robots.txt` show your domain, then submit the sitemap in Google Search Console.

Any static host works: run `npm run build` and upload the `out/` folder.

## 4. Meta Pixel

1. In Meta Business Suite, open Events Manager > Connect data sources > Web, and create a dataset (Pixel).
2. Copy its ID, which is digits only, into `NEXT_PUBLIC_META_PIXEL_ID`. The base code is already in the site, so skip Meta's "install code" steps.
3. Redeploy. A cookie banner now appears, and the Pixel loads only after a visitor presses Accept.

### Events the site sends

| Event | When | Details sent |
|---|---|---|
| `PageView` | Each page, once | None |
| `ViewContent` | A landing page opens, or a portfolio section reaches mid-screen | Page or section name |
| `Contact` | WhatsApp, email or phone link tapped, or the form opens an email draft | Which method, and from where |
| `EnquiryCTAClick` (custom) | A call-to-action button is pressed | Button and location |
| `Lead` | **Only** when your form service confirms it received the enquiry | Service chosen, and which form |

Names, emails and messages are never sent to Meta. Automatic matching and Meta's automatic event collection are off. If you turn on automatic advanced matching in Events Manager, check it stays compatible with your privacy policy.

## 5. Domain verification

In Business Settings > Brand safety > Domains, add your domain and choose the meta tag option. Copy only the `content` value into `NEXT_PUBLIC_META_DOMAIN_VERIFICATION`, redeploy, then press Verify.

Then, in Events Manager, confirm your events can be used for ads. Optimise your first campaign for `Lead`.

## 6. Campaign links

| Audience | Landing page |
|---|---|
| Website design | `/services/website-design/` |
| Web development | `/services/web-development/` |
| Video editing | `/services/video-editing/` |
| Small businesses and startups | `/services/small-business/` |

Send ads to these pages, not the home page: the home page opens with the 3D film, which is heavier and slower to reach an enquiry.

In the ad's **URL parameters** field, use Meta's dynamic values:

```
utm_source={{site_source_name}}&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}
```

Each enquiry then shows the campaign it came from. `{{site_source_name}}` tells you Facebook (`fb`) or Instagram (`ig`).

To add a landing page, add an entry to `SERVICES` in `src/lib/content.ts`.

## 7. Testing lead tracking

1. Install the Meta Pixel Helper Chrome extension, and open Events Manager > your dataset > Test events.
2. Open your live landing page in a private window, with UTM tags such as `?utm_source=test&utm_campaign=launch-check`.
3. Before pressing Accept, confirm the Helper finds no Pixel. Then press Accept and look for `PageView` and `ViewContent`.
4. Press a call-to-action and a WhatsApp button, and look for `EnquiryCTAClick` and `Contact`.
5. Send a real enquiry. Look for `Lead`, and check the email from your form service includes the UTM values.
6. Reload and decline in a new private window, and confirm nothing is sent.

Keep tests out of your real results by using the Test events screen, and don't leave test enquiries in your conversion counts when judging a campaign.

## 8. Conversions API (optional)

**It isn't implemented, and you don't need it to launch.** It needs a server to keep the access token secret, and this site has none.

The browser side is ready: each `Lead` uses an `event_id`, which is sent both to the Pixel and with the enquiry, so a server could report the same event and Meta would count it once.

When ad blockers start costing you noticeable conversions, add it like this:

1. Create a small server function, such as a Vercel Function or Cloudflare Worker, and point `NEXT_PUBLIC_ENQUIRY_ENDPOINT` at it.
2. Store `META_CAPI_ACCESS_TOKEN`, created under Events Manager > Settings, as a server-only variable with no `NEXT_PUBLIC_` prefix.
3. In the function: validate the input, apply rate limiting, forward the enquiry to your inbox, then send `Lead` to Meta's Conversions API with the same `event_name` and `event_id`.
4. Hash any email you send with SHA-256, as Meta requires, and only send data for visitors who accepted tracking.
5. Check deduplication in Events Manager with a test event code.

## 9. Security

- `npm run build` adds a Content Security Policy to every page (`scripts/add-csp.mjs`). It allows Meta's script and your form service only when those variables are set at build time, so a changed variable needs a rebuild.
- `vercel.json` sets the other security headers. These only apply on Vercel, so another host needs the same headers configured, especially framing protection.
- After deploying, check the browser console on a landing page for "Content Security Policy" errors while you run the tests in section 7. If Meta starts using a new address, add it in `scripts/add-csp.mjs`.
- New video? Add it to `VIDEOS`, then run `node scripts/video-thumbnails.mjs` and `node scripts/image-variants.mjs`.

## 10. Launch checklist

- [ ] Replace the placeholder hackathon projects in `PROJECTS` in `src/lib/content.ts`
- [ ] Confirm or correct "20+ Projects shipped", "I reply within a day", and each client's year and "My part"
- [ ] Have clients' permission to show their websites in ads
- [ ] Decide whether your phone number stays public, and set your WhatsApp number
- [ ] Have someone qualified review the privacy policy for the countries you target
- [ ] Deploy with your domain, and connect the form service
- [ ] Create the Pixel, verify the domain, and pass every test in section 7
- [ ] Check every landing page on a real phone over mobile data
- [ ] Create a Meta Business portfolio, ad account and payment method, and link your Facebook Page and Instagram
- [ ] Start with one campaign, one audience, one landing page and 2 or 3 ad creatives, using a Leads or Sales objective optimised for `Lead`
- [ ] Set a small daily budget you can afford to lose while learning
- [ ] Add the UTM parameters to each ad, and keep ads truthful, with no result claims you can't back up
- [ ] Reply to every enquiry quickly, and record which campaign led to real clients
