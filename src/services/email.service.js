const nodemailer = require("nodemailer");
const mailConfig = require("../config/mail");

let transporter;

const createTransporter = () => {
  if (!mailConfig.isConfigured) {
    return null;
  }

  // Gmail-friendly SMTP settings
  if (mailConfig.host === "smtp.gmail.com") {
    return nodemailer.createTransport({
      host: mailConfig.host,
      port: mailConfig.port,
      secure: false,
      auth: {
        user: mailConfig.auth.user,
        pass: mailConfig.auth.pass,
      },
      tls: {
        rejectUnauthorized: true,
      },
    });
  }

  return nodemailer.createTransport({
    host: mailConfig.host,
    port: mailConfig.port,
    secure: mailConfig.secure,
    auth: mailConfig.auth,
  });
};

const getTransporter = () => {
  if (!mailConfig.isConfigured) {
    throw new Error(
      "Email is not configured. Set EMAIL_HOST, EMAIL_USER, and EMAIL_PASS in .env"
    );
  }

  if (!transporter) {
    transporter = createTransporter();
  }

  return transporter;
};

const verifyEmailConnection = async () => {
  if (!mailConfig.isConfigured) {
    console.warn(
      "Email not configured. Forgot-password will log reset token to terminal in development."
    );
    return false;
  }

  try {
    const testTransporter = createTransporter();
    await testTransporter.verify();
    console.log("Email service connected successfully");
    return true;
  } catch (error) {
    console.error("Email service connection failed:", error.message);
    console.error(
      "Tip: For Gmail, use an App Password from https://myaccount.google.com/apppasswords"
    );
    return false;
  }
};

const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${mailConfig.clientUrl}/reset-password?token=${resetToken}`;

  if (!mailConfig.isConfigured) {
    if (process.env.NODE_ENV !== "production") {
      console.log("\n--- Password Reset (dev mode) ---");
      console.log(`Email: ${email}`);
      console.log(`Reset URL: ${resetUrl}`);
      console.log(`Token: ${resetToken}`);
      console.log("---------------------------------\n");
      return;
    }

    throw new Error("Email service is not configured");
  }

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Password Reset Request</h2>
      <p>You requested to reset your password. Click the button below to continue.</p>
      <a href="${resetUrl}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px;">
        Reset Password
      </a>
      <p style="margin-top:20px;color:#666;">This link expires in 15 minutes.</p>
      <p style="color:#666;">If you did not request this, you can safely ignore this email.</p>
    </div>
  `;

  await getTransporter().sendMail({
    from: `"Resume Parser" <${mailConfig.from}>`,
    to: email,
    subject: "Password Reset Request",
    html,
  });

  console.log(`Password reset email sent to ${email}`);
};

const sendVerificationEmail = async (email, verificationToken) => {
  const verifyUrl = `${mailConfig.clientUrl}/verify-email?token=${verificationToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Verify Your Email</h2>
      <p>Please verify your email address by clicking the button below.</p>
      <a href="${verifyUrl}" style="display:inline-block;padding:12px 24px;background:#16a34a;color:#fff;text-decoration:none;border-radius:6px;">
        Verify Email
      </a>
      <p style="margin-top:20px;color:#666;">If you did not create an account, ignore this email.</p>
    </div>
  `;

  await getTransporter().sendMail({
    from: `"Resume Parser" <${mailConfig.from}>`,
    to: email,
    subject: "Verify Your Email",
    html,
  });
};

module.exports = {
  verifyEmailConnection,
  sendPasswordResetEmail,
  sendVerificationEmail,
};
