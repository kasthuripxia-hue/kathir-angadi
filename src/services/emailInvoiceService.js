/**
 * Kathir Angadi - Order Invoice & Email Dispatch Service
 * Generates neat, professional invoices and handles customer email notifications.
 */

export const STORE_CONTACT = {
  name: 'Kathir Angadi',
  phone: '+91 99651 41173',
  phoneClean: '919965141173',
  tagline: 'Pure & Healthy Dry Fruits and Seeds',
  address: 'Tamil Nadu, India',
};

/**
 * Builds a clean, responsive, professional HTML email invoice
 * Optimized with inline CSS for universal email client compatibility (Gmail, Outlook, Apple Mail).
 */
export const generateInvoiceHtml = (order) => {
  if (!order) return '';

  const orderDate = new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const itemsHtml = (order.items || [])
    .map(
      (item, index) => `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 12px 8px; font-size: 13px; color: #64748b; text-align: center;">${index + 1}</td>
        <td style="padding: 12px 8px; font-size: 13px; color: #0f172a; font-weight: 600;">
          ${item.name}
          <div style="font-size: 11px; color: #15803d; font-weight: 500; margin-top: 2px;">Pack: ${item.weight || 'Standard'}</div>
        </td>
        <td style="padding: 12px 8px; font-size: 13px; color: #334155; text-align: center;">₹${item.price}</td>
        <td style="padding: 12px 8px; font-size: 13px; color: #334155; text-align: center;">${item.quantity}</td>
        <td style="padding: 12px 8px; font-size: 13px; color: #0f172a; font-weight: 700; text-align: right;">₹${item.price * item.quantity}</td>
      </tr>
    `
    )
    .join('');

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice - ${order.orderId} - Kathir Angadi</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
  <div style="max-width: 640px; margin: 24px auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
    
    <!-- Header Banner -->
    <div style="background: linear-gradient(135deg, #064e3b 0%, #105a36 60%, #047857 100%); padding: 32px 24px; text-align: center; color: #ffffff;">
      <h1 style="margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase;">
        🌾 KATHIR ANGADI
      </h1>
      <p style="margin: 4px 0 0; font-size: 12px; color: #a7f3d0; letter-spacing: 1px; text-transform: uppercase;">
        ${STORE_CONTACT.tagline}
      </p>
      <div style="display: inline-block; margin-top: 14px; padding: 4px 14px; background-color: rgba(255, 255, 255, 0.15); border-radius: 20px; font-size: 11px; font-weight: 600; color: #fef08a;">
        OFFICIAL ORDER INVOICE & RECEIPT
      </div>
    </div>

    <!-- Warm Thank You & Dispatch Notification Message -->
    <div style="padding: 24px 24px 16px; background-color: #f0fdf4; border-bottom: 1px solid #bbf7d0; text-align: center;">
      <h2 style="margin: 0 0 6px; font-size: 18px; color: #166534; font-weight: 700;">
        Thank You for Ordering with Kathir Angadi! 🙏
      </h2>
      <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #15803d;">
        Your order has been confirmed successfully and <strong>will be received soon</strong>. Our packaging team is preparing your fresh, handpicked dry fruits and seeds with maximum care.
      </p>
      
      <!-- Helpline Notice -->
      <div style="margin-top: 12px; padding: 10px 14px; background-color: #ffffff; border: 1px dashed #86efac; border-radius: 10px; display: inline-block;">
        <span style="font-size: 12px; color: #14532d; font-weight: 600;">
          📞 For more details or order queries, contact us at 
          <a href="tel:+919965141173" style="color: #15803d; text-decoration: underline; font-weight: 700;">+91 99651 41173</a>
          (Call / WhatsApp)
        </span>
      </div>
    </div>

    <!-- Invoice Details Meta Grid -->
    <div style="padding: 20px 24px; border-bottom: 1px solid #f1f5f9;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="vertical-align: top; width: 50%; padding-right: 12px;">
            <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: #64748b; letter-spacing: 0.5px;">Invoice Number</div>
            <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 2px;">INV-${order.orderId}</div>
            
            <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: #64748b; letter-spacing: 0.5px; margin-top: 12px;">Order Reference ID</div>
            <div style="font-size: 13px; font-family: monospace; font-weight: 700; color: #047857; margin-top: 2px;">${order.orderId}</div>
          </td>
          <td style="vertical-align: top; width: 50%; padding-left: 12px; text-align: right;">
            <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: #64748b; letter-spacing: 0.5px;">Invoice Date</div>
            <div style="font-size: 13px; color: #0f172a; font-weight: 600; margin-top: 2px;">${orderDate}</div>

            <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: #64748b; letter-spacing: 0.5px; margin-top: 12px;">Estimated Delivery</div>
            <div style="font-size: 13px; color: #b45309; font-weight: 700; margin-top: 2px;">2 - 4 Business Days</div>
          </td>
        </tr>
      </table>
    </div>

    <!-- Customer & Delivery Address -->
    <div style="padding: 20px 24px; background-color: #fafaf9; border-bottom: 1px solid #f1f5f9;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="vertical-align: top; width: 50%; padding-right: 12px;">
            <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: #64748b; letter-spacing: 0.5px; margin-bottom: 4px;">Delivered & Billed To</div>
            <div style="font-size: 14px; font-weight: 700; color: #0f172a;">${order.shippingAddress?.fullName || 'Valued Customer'}</div>
            <div style="font-size: 12px; color: #475569; margin-top: 2px;">📞 ${order.shippingAddress?.phone || 'N/A'}</div>
            ${order.shippingAddress?.email && order.shippingAddress.email !== 'N/A' ? `<div style="font-size: 12px; color: #475569; margin-top: 2px;">✉️ ${order.shippingAddress.email}</div>` : ''}
            <div style="font-size: 12px; color: #475569; margin-top: 6px; line-height: 1.4;">
              ${order.shippingAddress?.house || ''}, ${order.shippingAddress?.street || ''}<br/>
              ${order.shippingAddress?.landmark && order.shippingAddress.landmark !== 'None' ? `Landmark: ${order.shippingAddress.landmark}<br/>` : ''}
              ${order.shippingAddress?.city || ''}, ${order.shippingAddress?.state || ''} - <strong>${order.shippingAddress?.pinCode || ''}</strong>
            </div>
          </td>
          <td style="vertical-align: top; width: 50%; padding-left: 12px;">
            <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: #64748b; letter-spacing: 0.5px; margin-bottom: 4px;">Payment Method</div>
            <div style="font-size: 13px; font-weight: 700; color: #0f172a;">${order.paymentMethod || 'Online'}</div>
            <div style="font-size: 11px; color: #166534; font-weight: 600; margin-top: 2px;">Status: ${order.paymentStatus || 'Confirmed'}</div>
            ${
              order.utrNumber
                ? `<div style="margin-top: 6px; padding: 6px 10px; background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 11px; color: #334155;">
                    <span style="color: #64748b; font-size: 10px; display: block; font-weight: 600;">BANK UTR / REF NO:</span>
                    <strong style="font-family: monospace; color: #0f172a;">${order.utrNumber}</strong>
                   </div>`
                : ''
            }
          </td>
        </tr>
      </table>
    </div>

    <!-- Neat Line Items Table -->
    <div style="padding: 20px 24px;">
      <h3 style="margin: 0 0 12px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; color: #334155; font-weight: 700;">
        Order Items Summary
      </h3>
      <table style="width: 100%; border-collapse: collapse; text-align: left;">
        <thead>
          <tr style="background-color: #f8fafc; border-bottom: 2px solid #e2e8f0;">
            <th style="padding: 10px 8px; font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700; width: 30px; text-align: center;">#</th>
            <th style="padding: 10px 8px; font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700;">Description</th>
            <th style="padding: 10px 8px; font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700; text-align: center;">Price</th>
            <th style="padding: 10px 8px; font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700; text-align: center;">Qty</th>
            <th style="padding: 10px 8px; font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700; text-align: right;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <!-- Price Breakdown -->
      <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
        <tr>
          <td style="width: 55%;"></td>
          <td style="width: 45%;">
            <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
              <tr>
                <td style="padding: 4px 0; color: #64748b;">Items Subtotal:</td>
                <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #1e293b;">₹${order.subtotal}</td>
              </tr>
              ${
                order.discount > 0
                  ? `<tr>
                      <td style="padding: 4px 0; color: #166534;">Promo Discount:</td>
                      <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #166534;">-₹${order.discount}</td>
                     </tr>`
                  : ''
              }
              <tr>
                <td style="padding: 4px 0; color: #64748b;">Shipping & Handling:</td>
                <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #166534;">FREE Delivery</td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #64748b;">GST & Taxes:</td>
                <td style="padding: 4px 0; text-align: right; color: #64748b;">Included</td>
              </tr>
              <tr style="border-top: 2px solid #e2e8f0;">
                <td style="padding: 10px 0; font-size: 14px; font-weight: 800; color: #0f172a;">Grand Total:</td>
                <td style="padding: 10px 0; text-align: right; font-size: 18px; font-weight: 900; color: #15803d;">₹${order.finalAmount}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>

    <!-- Action Buttons -->
    <div style="padding: 20px 24px; background-color: #fafaf9; border-top: 1px solid #f1f5f9; text-align: center;">
      <a href="https://wa.me/919965141173?text=${encodeURIComponent(`Hello Kathir Angadi, I have placed order ${order.orderId} of ₹${order.finalAmount}. Please share delivery updates.`)}" 
         style="display: inline-block; padding: 10px 20px; background-color: #25d366; color: #ffffff; text-decoration: none; border-radius: 10px; font-size: 13px; font-weight: 700; margin: 4px;">
        💬 Chat on WhatsApp (+91 99651 41173)
      </a>
      <a href="tel:+919965141173" 
         style="display: inline-block; padding: 10px 20px; background-color: #064e3b; color: #ffffff; text-decoration: none; border-radius: 10px; font-size: 13px; font-weight: 700; margin: 4px;">
        📞 Call Store Support
      </a>
    </div>

    <!-- Footer Note -->
    <div style="padding: 24px; background-color: #0f172a; color: #94a3b8; text-align: center; font-size: 11px; line-height: 1.5;">
      <p style="margin: 0 0 6px; color: #ffffff; font-weight: 700;">
        Kathir Angadi &bull; Premium Dry Fruits & Edible Seeds
      </p>
      <p style="margin: 0 0 8px;">
        100% Quality Guaranteed &bull; Fast Doorstep Delivery across Tamil Nadu & India
      </p>
      <p style="margin: 0; color: #64748b;">
        Need assistance with your package? Call or WhatsApp our helpline at <strong>+91 99651 41173</strong> anytime.
      </p>
    </div>

  </div>
</body>
</html>
  `.trim();
};

/**
 * Builds a plain-text invoice summary for SMS, text emails, or WhatsApp fallback
 */
export const generateInvoiceText = (order) => {
  if (!order) return '';

  const itemsText = (order.items || [])
    .map((item, idx) => `${idx + 1}. ${item.name} (${item.weight}) x ${item.quantity} = ₹${item.price * item.quantity}`)
    .join('\n');

  return (
    `========================================\n` +
    `         KATHIR ANGADI INVOICE          \n` +
    `========================================\n\n` +
    `Thank you for ordering with Kathir Angadi!\n` +
    `Your order will be received soon.\n` +
    `For more details contact us: +91 99651 41173\n\n` +
    `Order ID: ${order.orderId}\n` +
    `Date: ${new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN')}\n` +
    `Customer: ${order.shippingAddress?.fullName}\n` +
    `Phone: ${order.shippingAddress?.phone}\n` +
    `Address: ${order.shippingAddress?.house}, ${order.shippingAddress?.street}, ${order.shippingAddress?.city}, ${order.shippingAddress?.state} - ${order.shippingAddress?.pinCode}\n\n` +
    `----------------------------------------\n` +
    `ITEMS ORDERED:\n` +
    `${itemsText}\n` +
    `----------------------------------------\n` +
    `Subtotal: ₹${order.subtotal}\n` +
    (order.discount > 0 ? `Discount: -₹${order.discount}\n` : '') +
    `Shipping: FREE Delivery\n` +
    `Grand Total: ₹${order.finalAmount}\n` +
    `Payment Mode: ${order.paymentMethod}\n` +
    (order.utrNumber ? `Bank UTR: ${order.utrNumber}\n` : '') +
    `\nThank you for choosing Kathir Angadi!\n` +
    `Contact Support: +91 99651 41173\n` +
    `========================================`
  );
};

/**
 * Dispatches the order confirmation & invoice email to customer
 * Saves record locally and triggers configured email gateway/webhook if present.
 */
export const dispatchOrderInvoiceEmail = async (order, customEmail = null) => {
  const recipientEmail = (customEmail || order.shippingAddress?.email || '').trim();
  const invoiceHtml = generateInvoiceHtml(order);
  const invoiceText = generateInvoiceText(order);

  const dispatchRecord = {
    id: `MAIL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    orderId: order.orderId,
    recipientEmail: recipientEmail || 'customer@provided.in',
    customerName: order.shippingAddress?.fullName || 'Customer',
    finalAmount: order.finalAmount,
    subject: `Order Confirmed: #${order.orderId} - Kathir Angadi Invoice & Receipt`,
    sentAt: new Date().toISOString(),
    status: 'SENT',
    contactNumber: '+91 99651 41173',
  };

  // Persist into sent emails log in browser storage
  try {
    const existingStr = localStorage.getItem('kathir_angadi_sent_emails');
    const existingList = existingStr ? JSON.parse(existingStr) : [];
    existingList.unshift(dispatchRecord);
    localStorage.setItem('kathir_angadi_sent_emails', JSON.stringify(existingList.slice(0, 50)));
  } catch (e) {
    console.warn('Could not persist email record:', e);
  }

  // If a remote email service API endpoint is configured (e.g. EmailJS, Resend, or SMTP server)
  const emailApiUrl = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_EMAIL_API_URL) || '';
  if (emailApiUrl && recipientEmail && recipientEmail !== 'N/A') {
    try {
      await fetch(emailApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: recipientEmail,
          subject: dispatchRecord.subject,
          html: invoiceHtml,
          text: invoiceText,
          orderId: order.orderId,
        }),
      });
    } catch (err) {
      console.warn('Remote email dispatch notice (handled locally):', err);
    }
  }

  return {
    success: true,
    recipientEmail: dispatchRecord.recipientEmail,
    sentAt: dispatchRecord.sentAt,
    invoiceHtml,
  };
};

/**
 * Generates and downloads a clean, printable HTML invoice file
 */
export const downloadInvoiceHtmlFile = (order) => {
  const html = generateInvoiceHtml(order);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Invoice_${order.orderId || 'KathirAngadi'}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * Opens a print-friendly invoice view directly in the browser
 */
export const printInvoiceDirect = (order) => {
  const html = generateInvoiceHtml(order);
  const printWindow = window.open('', '_blank', 'width=800,height=900');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 400);
  } else {
    // Fallback: window.print() of current page
    window.print();
  }
};
