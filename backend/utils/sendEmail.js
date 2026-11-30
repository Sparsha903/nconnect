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

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      to,
      subject,
      html,
      text: text || subject,
      from: process.env.EMAIL_FROM || 'nConnect <noreply@nconnect.in>',
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Mail service responded ${res.status}: ${body.slice(0, 200)}`);
  }

  return res.json().catch(() => ({ ok: true }));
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

async function sendWelcomeEmail(user) {
  return safeSend({
    to: user.email,
    subject: 'Welcome to nConnect by NammaQA',
    html: wrapHtml(`Welcome, ${user.name}!`, `
      <p style="font-size:15px;color:#444;line-height:1.6;">
        Your nConnect account has been created. You can view your registrations, event pass, and updates anytime on your dashboard.
      </p>
    `),
    text: `Welcome to nConnect, ${user.name}! Your account has been created.`,
  });
}

async function sendRegistrationEmail(user, reg) {
  const ev = reg.event || {};
  const isConfirmed = reg.status === 'confirmed';
  return safeSend({
    to: user.email,
    subject: isConfirmed ? `Pass Confirmed: ${ev.title || 'nConnect'}` : `Registration Received: ${ev.title || 'nConnect'}`,
    html: wrapHtml(isConfirmed ? 'You are confirmed!' : 'Registration received', `
      <p style="font-size:15px;color:#444;line-height:1.6;">
        Hi ${user.name}, your registration for <strong>${ev.title || 'nConnect'}</strong> is recorded.
      </p>
      <div style="background:#f6be25;border-radius:8px;padding:16px;margin:18px 0;color:#10104c;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Registration ID</div>
        <div style="font-size:22px;font-weight:700;margin-top:4px;">${reg.registrationId}</div>
        <div style="font-size:13px;margin-top:6px;">Status: <strong>${isConfirmed ? 'CONFIRMED' : 'AWAITING PAYMENT'}</strong></div>
      </div>
    `),
    text: `Hi ${user.name}, registration ID ${reg.registrationId} for ${ev.title || 'nConnect'} (${reg.status}).`,
  });
}

async function sendPaymentSubmittedEmail(user, reg, payment) {
  const ev = reg?.event || {};
  return safeSend({
    to: user.email,
    subject: `Payment Submitted: ${ev.title || 'nConnect'}`,
    html: wrapHtml('Payment submitted for verification', `
      <p style="font-size:15px;color:#444;line-height:1.6;">
        Hi ${user.name}, we received your payment details for <strong>${ev.title || 'nConnect'}</strong>.
      </p>
      <p style="font-size:14px;color:#10104c;">
        <strong>Transaction ID:</strong> ${payment.transactionId}<br/>
        <strong>Registration ID:</strong> ${reg?.registrationId || '—'}
      </p>
      <p style="font-size:14px;color:#555;line-height:1.6;">
        Our team will verify your payment and confirm your pass shortly.
      </p>
    `),
    text: `Hi ${user.name}, your payment (Txn: ${payment.transactionId}) for ${ev.title || 'nConnect'} is under verification.`,
  });
}

async function sendPaymentApprovedEmail(user, reg, payment) {
  const ev = reg?.event || {};
  return safeSend({
    to: user.email,
    subject: `Entry Pass Confirmed: ${ev.title || 'nConnect'}`,
    html: wrapHtml('Your entry pass is confirmed!', `
      <p style="font-size:15px;color:#444;line-height:1.6;">
        Hi ${user.name}, your payment has been verified and your spot for <strong>${ev.title || 'nConnect'}</strong> is confirmed.
      </p>
      <div style="background:#f6be25;border-radius:8px;padding:16px;margin:18px 0;color:#10104c;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Confirmed Pass ID</div>
        <div style="font-size:22px;font-weight:700;margin-top:4px;">${reg?.registrationId || '—'}</div>
        <div style="font-size:13px;margin-top:6px;">Transaction ID: ${payment.transactionId || '—'}</div>
      </div>
    `),
    text: `Hi ${user.name}, your payment is verified! Confirmed Pass ID: ${reg?.registrationId || ''}.`,
  });
}

async function sendPaymentRejectedEmail(user, reg, payment) {
  const ev = reg?.event || {};
  return safeSend({
    to: user.email,
    subject: `Payment Issue: ${ev.title || 'nConnect'}`,
    html: wrapHtml('Payment could not be verified', `
      <p style="font-size:15px;color:#444;line-height:1.6;">
        Hi ${user.name}, we could not verify your payment (Transaction ID: <strong>${payment.transactionId || '—'}</strong>) for <strong>${ev.title || 'nConnect'}</strong>.
      </p>
      ${payment.adminNote ? `<p style="font-size:14px;color:#c0392b;">Note: ${payment.adminNote}</p>` : ''}
      <p style="font-size:14px;color:#555;line-height:1.6;">
        Please re-submit your payment proof from your dashboard or contact us for help.
      </p>
    `),
    text: `Hi ${user.name}, your payment (${payment.transactionId || ''}) could not be verified. ${payment.adminNote || ''}`,
  });
}

module.exports = {
  sendEmail,
  sendOtpEmail,
  sendWelcomeEmail,
  sendRegistrationEmail,
  sendPaymentSubmittedEmail,
  sendPaymentApprovedEmail,
  sendPaymentRejectedEmail,
};
