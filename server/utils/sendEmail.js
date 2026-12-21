const sendWithResend = async (to, subject, html) => {
  if (!process.env.RESEND_API_KEY) {
    console.log("Email skipped: RESEND_API_KEY not configured");
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "AbhiCart <onboarding@resend.dev>",
      to: [to],
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend error (${res.status}): ${errText}`);
  }
};

const sendOrderConfirmation = async (toEmail, customerName, order) => {
  const itemsList = order.items
    .map(
      (item) =>
        `<li>${item.title} × ${item.quantity} — ₹${(item.price * item.quantity).toLocaleString("en-IN")}</li>`
    )
    .join("");

  await sendWithResend(
    toEmail,
    `Order Confirmed — #${order._id.toString().slice(-6).toUpperCase()}`,
    `
      <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: auto;">
        <h2 style="color: #2563eb;">Thank you for your order, ${customerName}!</h2>
        <p>Your payment has been verified and your order is now <strong>${order.orderStatus}</strong>.</p>
        <h3>Order Summary</h3>
        <ul>${itemsList}</ul>
        <p><strong>Total Paid:</strong> ₹${order.totalAmount.toLocaleString("en-IN")}</p>
        <p><strong>Shipping Address:</strong> ${order.shippingAddress}</p>
        <p style="color: #64748b; font-size: 0.9rem;">Payment ID: ${order.paymentId || "N/A"}</p>
      </div>
    `
  );
};

const sendOtpEmail = async (toEmail, otp) => {
  await sendWithResend(
    toEmail,
    `Your AbhiCart Login Code: ${otp}`,
    `
      <div style="font-family: system-ui, sans-serif; max-width: 460px; margin: auto;">
        <h2>Your One-Time Login Code</h2>
        <p style="font-size: 2rem; font-weight: 700; letter-spacing: 6px; color: #2563eb;">
          ${otp}
        </p>
        <p>This code expires in <strong>10 minutes</strong>. If you didn't request it, you can ignore this email.</p>
      </div>
    `
  );
};

module.exports = { sendOrderConfirmation, sendOtpEmail };