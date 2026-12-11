// Bedrock Group website Worker.
// Serves the static site from ./public and handles POST /api/enquiry.
// Secrets/vars (set in Cloudflare): TURNSTILE_SECRET (secret), FROM_ADDRESS, TO_ADDRESS.

const MAX_LEN = { name: 120, organisation: 160, email: 200, phone: 40, location: 160, timing: 60, message: 5000 };

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

function clean(value, max) {
  return String(value || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function verifyTurnstile(token, ip, secret) {
  if (!secret) return true; // Turnstile not configured yet (local testing only)
  if (!token) return false;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const data = await r.json();
  return data.success === true;
}

async function handleEnquiry(request, env) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: 'Please use the form on the contact page.' }, 400);
  }

  // Honeypot: real people never see this field. Pretend success so bots move on.
  if (clean(form.get('website'), 200)) return json({ ok: true });

  const f = {};
  for (const key of Object.keys(MAX_LEN)) f[key] = clean(form.get(key), MAX_LEN[key]);
  const builds = form.getAll('build').map((b) => clean(b, 60)).filter(Boolean).slice(0, 6);

  if (!f.name || !f.location || !f.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) {
    return json({ ok: false, error: 'Please fill in your name, a valid email, the site location and a message.' }, 400);
  }

  const ip = request.headers.get('CF-Connecting-IP');
  const human = await verifyTurnstile(form.get('cf-turnstile-response'), ip, env.TURNSTILE_SECRET);
  if (!human) return json({ ok: false, error: 'Please complete the “verify you are human” check and try again.' }, 400);

  const lines = [
    ['Name', f.name],
    ['Organisation', f.organisation],
    ['Email', f.email],
    ['Phone', f.phone],
    ['Wants to build', builds.join(', ')],
    ['Site location', f.location],
    ['Timing', f.timing],
  ].filter(([, v]) => v);

  const text = lines.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\nMessage:\n${f.message}\n`;
  const html =
    '<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:15px;border-collapse:collapse">' +
    lines.map(([k, v]) => `<tr><td style="color:#4F5D56"><b>${k}</b></td><td>${escapeHtml(v)}</td></tr>`).join('') +
    `</table><p style="font-family:Arial,sans-serif;font-size:15px;white-space:pre-wrap">${escapeHtml(f.message)}</p>`;

  if (!env.EMAIL) {
    // Email sending not set up yet (no domain): log it, and ask the person to email directly so nothing is lost.
    console.log('Enquiry (no EMAIL binding):\n' + text);
    return json({ ok: false, error: 'Our enquiry form isn’t switched on yet. Please email nick@bedrockgroup.org.nz and we’ll get back to you.' }, 503);
  }

  try {
    await env.EMAIL.send({
      from: { email: env.FROM_ADDRESS, name: 'Bedrock website' },
      to: env.TO_ADDRESS,
      replyTo: { email: f.email, name: f.name },
      subject: `Website enquiry: ${builds[0] || 'new build'} — ${f.location}`,
      text,
      html,
    });
    return json({ ok: true });
  } catch (err) {
    console.error('Email send failed', err && err.code, err && err.message);
    return json({ ok: false, error: 'Sorry, that didn’t send. Please email nick@bedrockgroup.org.nz instead.' }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/enquiry') {
      if (request.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
      return handleEnquiry(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
