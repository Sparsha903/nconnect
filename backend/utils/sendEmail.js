const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send an OTP email to the given address.
 * @param {string} to  - Recipient email
 * @param {string} otp - 6-digit OTP
 * @param {string} name - Recipient name
 */
async function sendOtpEmail(to, otp, name) {
  const html = `
    <div style="font-family:Georgia,serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#fff;">
      <div style="border-top:4px solid #10104c;padding-top:20px;margin-bottom:24px;">
        <span style="font-size:22px;font-weight:700;color:#10104c;letter-spacing:-0.5px;">n<span style="color:#c0392b;">C</span>onnect</span>
      </div>
      <p style="font-size:16px;color:#111;margin:0 0 8px;">Hi ${name},</p>
      <p style="font-size:15px;color:#444;margin:0 0 24px;line-height:1.6;">
        Use the code below to verify your email address. It expires in <strong>10 minutes</strong>.
      </p>
      <div style="background:#f6be25;border-radius:8px;padding:20px;text-align:center;margin-bottom:24px;">
        <span style="font-size:36px;font-weight:700;letter-spacing:12px;color:#10104c;">${otp}</span>
      </div>
      <p style="font-size:13px;color:#888;margin:0;line-height:1.6;">
        If you did not request this, you can safely ignore this email.
      </p>
      <div style="border-top:1px solid #eee;margin-top:32px;padding-top:16px;">
        <p style="font-size:12px;color:#aaa;margin:0;">nConnect by NammaQA · Bengaluru</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"nConnect" <${process.env.EMAIL_USER}>`,
    to,
    subject: `${otp} is your nConnect verification code`,
    html,
  });
}

module.exports = { sendOtpEmail };
