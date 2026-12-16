# Bedrock Group website

Five static pages plus a contact form, hosted on Cloudflare Workers (static assets). Brand: Bedrock Group brand kit (terracotta #C83F28, ochre #C46335, earth #2B1810, stone #8C8C8C, white). Headings in Bitter, paragraphs in Plus Jakarta Sans, both self-hosted in `public/assets/fonts` under the SIL Open Font Licence. Logos and icons are in `public/assets/logo` (two-tone in the header, white monochrome in the footer).

```
public/            the website (plain HTML + CSS, no build step)
  index.html       Home
  homes.html       What we build
  our-work.html    Our work (track record, gallery, stories)
  about.html       About us, governance, privacy
  contact.html     Enquiry form
  404.html
  assets/          styles.css, site.js, fonts/, logo/, photos (add to assets/photos/)
src/index.js       Worker: serves public/ and handles POST /api/enquiry
wrangler.jsonc     Cloudflare configuration
```

## Before launch: fill the placeholders

Search the HTML for `[` to find every placeholder. The main ones:

- Photos: each grey/blue box labelled "Photo: …". Put images in `public/assets/photos/` (about 2000 px on the long edge, ~300 KB, JPG or WebP) and replace the `<div class="placeholder">…</div>` inside that `.photo` box with `<img src="assets/photos/your-file.jpg" alt="Describe the photo">`. Get written consent for photos of people or identifiable homes.
- Testimonials: real quotes only, with written permission. Remove the `quote--draft` class and the "Testimonial to come" tag when replaced.
- Mission statement, phone number, reply time, team names, governance wording.
- Specification detail on `homes.html` (insulation, glazing, ventilation, certifications).
- Track record on `our-work.html`: confirm wording and statuses with the Diocese. The figures come from the Synod Housing Programme update (21 dwellings across 5 sites by end of 2026).

## Deploy

1. Push this folder to a private GitHub repository owned by Bedrock.
2. Cloudflare dashboard → Workers & Pages → Create → Import a repository → choose it. Build command: none. Deploy command: `npx wrangler deploy`.
3. Turnstile: Cloudflare dashboard → Turnstile → Add widget for `bedrockgroup.org.nz`. Paste the **site key** into `public/contact.html` (done: site key 0x4AAAAAAGx1F_MULofp6-SL). Add the **secret key** to the Worker as a secret named `TURNSTILE_SECRET`.
4. Email Sending: Cloudflare dashboard → Email → Email Sending → set up the subdomain `notify.bedrockgroup.org.nz`, and verify `enquiries@bedrockgroup.org.nz` as a destination address. On the free plan the Worker can send only to verified destinations, which is all the form needs.
5. Custom domain: Worker → Settings → Domains & Routes → add `bedrockgroup.org.nz` and `www.bedrockgroup.org.nz`. Redirect `bedrockgroup.nz` with a Redirect Rule.
6. Test: send an enquiry from a phone and a laptop; check it arrives in enquiries@ and that Reply goes to the enquirer.

## Local preview

```
npx wrangler dev
```

Without the email binding or Turnstile secret, the Worker logs enquiries to the console instead of sending them.
