/**
 * Central email sender — routes all outgoing emails through MAIL_API_URL
 * configured in backend/.env (e.g. https://bowizzy-mail.vercel.app/api/send).
 */
async function sendEmail({ to, subject, html, text }) {
  const url = (process.env.MAIL_API_URL || '').trim();
  if (!url) {
    console.warn('MAIL_API_URL is not set in .env — skipping email to', to);
    return { skipped: true };
  }

  const headers = { 'Content-Type': 'application/json' };
  if (process.env.MAIL_API_KEY) {
    headers['Authorization'] = `Bearer ${process.env.MAIL_API_KEY}`;
    headers['x-api-key'] = process.env.MAIL_API_KEY;
  }

  const payload = { to, subject, html };
  if (process.env.EMAIL_FROM) payload.from = process.env.EMAIL_FROM;

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Mail service responded ${res.status}: ${body.slice(0, 200)}`);
  }

  const out = await res.json().catch(() => ({ ok: true }));
  console.log('Email sent to', to, out.messageId || '');
  return out;
}

function wrapHtml(title, bodyHtml) {
  return `
    <div style="font-family:Georgia,serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#fff;color:#111;">
      <div style="border-top:4px solid #10104c;padding-top:18px;margin-bottom:22px;">
        <span style="font-size:22px;font-weight:700;color:#10104c;letter-spacing:-0.5px;">n<span style="color:#c0392b;">C</span>onnect</span>
      </div>
      <h2 style="margin:0 0 12px;color:#10104c;font-size:22px;">${title}</h2>
      ${bodyHtml}
      <div style="border-top:1px solid #eee;margin-top:28px;padding-top:14px;">
        <p style="font-size:12px;color:#888;margin:0;">nConnect by NammaQA · Bengaluru</p>
      </div>
    </div>
  `;
}

const safeSend = (opts) =>
  sendEmail(opts).catch((err) => console.error('Email send failed:', err.message));

async function sendOtpEmail(to, otp, name) {
  return safeSend({
    to,
    subject: `${otp} is your nConnect verification code`,
    html: wrapHtml('Verify your email', `
      <p style="font-size:15px;color:#444;margin:0 0 20px;line-height:1.6;">
        Hi ${name}, use the code below to verify your email. It expires in <strong>10 minutes</strong>.
      </p>
      <div style="background:#f6be25;border-radius:8px;padding:18px;text-align:center;margin-bottom:16px;">
        <span style="font-size:32px;font-weight:700;letter-spacing:10px;color:#10104c;">${otp}</span>
      </div>
    `),
    text: `Hi ${name}, your nConnect verification code is ${otp}. It expires in 10 minutes.`,
  });
}

async function sendPassConfirmedEmail(user, reg, payment) {
  const ev = reg?.event || {};
  const baseUrl = (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, '');
  const passUrl = `${baseUrl}/dashboard/passes`;
  const txnLine = payment?.transactionId ? `<div style="font-size:13px;margin-top:4px;">Transaction ID: ${payment.transactionId}</div>` : '';

  return safeSend({
    to: user.email,
    subject: `Welcome to nConnect! Your Pass is Confirmed`,
    html: wrapHtml(`Welcome to nConnect, ${user.name}!`, `
      <p style="font-size:15px;color:#444;line-height:1.6;">
        Your registration and payment for <strong>${ev.title || 'nConnect'}</strong> are confirmed. We look forward to seeing you there!
      </p>
      <div style="background:#f6be25;border-radius:8px;padding:18px;margin:20px 0;color:#10104c;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Confirmed Pass ID</div>
        <div style="font-size:22px;font-weight:700;margin-top:4px;">${reg?.registrationId || '—'}</div>
        ${txnLine}
      </div>
      <div style="margin:24px 0;">
        <a href="${passUrl}" style="display:inline-block;background:#c0392b;color:#ffffff;text-decoration:none;font-family:sans-serif;font-weight:700;font-size:15px;padding:12px 24px;border-radius:8px;">
          View Pass
        </a>
      </div>
    `),
    text: `Welcome to nConnect, ${user.name}! Your pass (${reg?.registrationId || ''}) is confirmed. View your pass at ${passUrl}`,
  });
}

async function sendCertificatePublishedEmail(user, ev, cert) {
  const baseUrl = (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, '');
  const certUrl = `${baseUrl}/dashboard/certificates`;
  const feedbackUrl = `${baseUrl}/dashboard/feedback`;

  return safeSend({
    to: user.email,
    subject: `Your nConnect Certificate is Ready: ${ev?.title || 'nConnect'}`,
    html: wrapHtml(`Congratulations, ${user.name}!`, `
      <p style="font-size:15px;color:#444;line-height:1.6;">
        Thank you for attending <strong>${ev?.title || 'nConnect'}</strong>. Your certificate of participation is now published.
      </p>
      <div style="background:#f6be25;border-radius:8px;padding:18px;margin:20px 0;color:#10104c;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Certificate ID</div>
        <div style="font-size:22px;font-weight:700;margin-top:4px;">${cert.certificateId}</div>
      </div>
      <div style="margin:24px 0;">
        <a href="${certUrl}" style="display:inline-block;background:#c0392b;color:#ffffff;text-decoration:none;font-family:sans-serif;font-weight:700;font-size:15px;padding:12px 24px;border-radius:8px;margin-right:10px;">
          View Certificate
        </a>
        <a href="${feedbackUrl}" style="display:inline-block;background:#10104c;color:#ffffff;text-decoration:none;font-family:sans-serif;font-weight:700;font-size:15px;padding:12px 24px;border-radius:8px;">
          Share Feedback
        </a>
      </div>
    `),
    text: `Hi ${user.name}, your certificate (${cert.certificateId}) for ${ev?.title || 'nConnect'} is ready at ${certUrl}. Share feedback at ${feedbackUrl}.`,
  });
}

module.exports = {
  sendEmail,
  sendOtpEmail,
  sendPassConfirmedEmail,
  sendCertificatePublishedEmail,
};
