import nodemailer from "nodemailer";

const DEFAULT_SMS_API_URL =
  "https://smsapiph.onrender.com/api/v1/send/sms";

export function assertOtpDeliveryConfigured(channel) {
  if (channel === "sms") {
    if (!process.env.SMS_API_KEY)
      throw new Error("SMS_API_KEY is not configured.");
    return;
  }
  if (channel === "email") {
    if (
      !process.env.SMTP_HOST ||
      !process.env.SMTP_USER ||
      !process.env.SMTP_PASS
    )
      throw new Error("SMTP_HOST, SMTP_USER, and SMTP_PASS must be configured.");
    const port = Number(process.env.SMTP_PORT || 587);
    if (!Number.isInteger(port) || port < 1 || port > 65535)
      throw new Error("SMTP_PORT must be a valid port number.");
    return;
  }
  throw new Error("Unsupported OTP delivery channel.");
}

async function sendThroughProvider(destination, message) {
  const apiKey = process.env.SMS_API_KEY;
  const response = await fetch(
    process.env.SMS_API_URL || DEFAULT_SMS_API_URL,
    {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ recipient: destination, message }),
      signal: AbortSignal.timeout(10000),
    },
  );

  if (!response.ok)
    throw new Error(`SMS provider returned HTTP ${response.status}.`);
}

async function sendEmail(destination, code) {
  assertOtpDeliveryConfigured("email");
  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || SMTP_USER,
    to: destination,
    subject: "The Baguio Guide verification code",
    text: `Your verification code is ${code}. It expires in 5 minutes. If you did not request it, you can ignore this message.`,
  });
}

export async function sendOtpNotification({
  channel,
  destination,
  code,
}) {
  assertOtpDeliveryConfigured(channel);
  if (channel === "email") return sendEmail(destination, code);
  const message = `Your The Baguio Guide verification code is ${code}. It expires in 5 minutes.`;
  return sendThroughProvider(destination, message);
}
