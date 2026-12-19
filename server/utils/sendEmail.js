const nodemailer = require("nodemailer");

const sendOrderConfirmation = async (toEmail, customerName, order) => {
    
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log("Email skipped: EMAIL_USER / EMAIL_PASS not configured");
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    ...(process.env.NODE_ENV !== "production" && {
      tls: { rejectUnauthorized: false },
    }),
  });

  const itemsList = order.items
    .map(
      (item) =>
        `<li>${item.title} × ${item.quantity} — ₹${(item.price * item.quantity).toLocaleString("en-IN")}</li>`
    )
    .join("");

  await transporter.sendMail({
    from: `"AbhiCart" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Order Confirmed — #${order._id.toString().slice(-6).toUpperCase()}`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: auto;">
        <h2 style="color: #2563eb;">Thank you for your order, ${customerName}!</h2>
        <p>Your payment has been verified and your order is now <strong>${order.orderStatus}</strong>.</p>
        <h3>Order Summary</h3>
        <ul>${itemsList}</ul>
        <p><strong>Total Paid:</strong> ₹${order.totalAmount.toLocaleString("en-IN")}</p>
        <p><strong>Shipping Address:</strong> ${order.shippingAddress}</p>
        <p style="color: #64748b; font-size: 0.9rem;">Payment ID: ${order.paymentId || "N/A"}</p>
      </div>
    `,
  });
};
const sendOtpEmail = async (toEmail, otp) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log("OTP Email skipped (dev code):", otp);
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    ...(process.env.NODE_ENV !== "production" && {
      tls: { rejectUnauthorized: false },
    }),
  });

  await transporter.sendMail({
    from: `"AbhiCart" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Your AbhiCart Login Code: ${otp}`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 460px; margin: auto;">
        <h2>Your One-Time Login Code</h2>
        <p style="font-size: 2rem; font-weight: 700; letter-spacing: 6px; color: #2563eb;">
          ${otp}
        </p>
        <p>This code expires in <strong>10 minutes</strong>. If you didn't request it, you can ignore this email.</p>
      </div>
    `,
  });
};
module.exports = { sendOrderConfirmation ,sendOtpEmail};