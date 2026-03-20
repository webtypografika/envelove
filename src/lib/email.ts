import nodemailer from "nodemailer";
import { getSetting } from "@/lib/settings";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const FROM = `"Stamp.gr" <${process.env.SMTP_USER}>`;
const ADMIN_EMAIL = process.env.CONTACT_EMAIL || "orders@stamp.gr";

interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: string;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  shippingAddress: string;
  shippingCity: string;
  shippingZip: string;
  bankName?: string;
  bankIban?: string;
  bankBeneficiary?: string;
  items: {
    stampModelId: string;
    quantity: number;
    unitPrice: number;
    printSvg?: string | null;
  }[];
}

const paymentLabels: Record<string, string> = {
  vivawallet: "Κάρτα (Viva Wallet)",
  paypal: "PayPal",
  cod: "Αντικαταβολή",
  bank_transfer: "Τραπεζική Κατάθεση",
  in_store: "Πληρωμή στο κατάστημα",
};

function formatPrice(cents: number) {
  return `${cents.toFixed(2)}€`;
}

function orderItemsHtml(items: OrderEmailData["items"]) {
  return items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px;border-bottom:1px solid #eee">${item.stampModelId}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${item.quantity}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:right">${formatPrice(item.unitPrice)}</td>
        </tr>`
    )
    .join("");
}

export async function sendMagicLink(email: string, token: string) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.stamp.gr";
  const link = `${siteUrl}/auth/verify?token=${token}`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#00a0e3;padding:20px;text-align:center">
        <a href="https://www.stamp.gr"><img src="https://www.stamp.gr/images/stamp%20logo%20white.svg" alt="Stamp.gr - Σφραγίδες Online" style="height:40px" /></a>
      </div>
      <div style="padding:30px 20px">
        <h2 style="color:#333;margin-bottom:10px">Σύνδεση στο Stamp.gr</h2>
        <p style="color:#555;line-height:1.6">
          Πατήστε τον παρακάτω σύνδεσμο για να συνδεθείτε στον λογαριασμό σας:
        </p>
        <div style="text-align:center;margin:30px 0">
          <a href="${link}" style="display:inline-block;background:#2563eb;color:white;text-decoration:none;padding:14px 32px;border-radius:8px;font-size:16px;font-weight:600">
            Σύνδεση
          </a>
        </div>
        <p style="color:#999;font-size:13px;line-height:1.5">
          Ο σύνδεσμος λήγει σε <strong>15 λεπτά</strong>.<br/>
          Αν δεν ζητήσατε εσείς αυτό το email, μπορείτε να το αγνοήσετε.
        </p>
        <p style="color:#999;font-size:12px;margin-top:20px;word-break:break-all">
          Αν ο σύνδεσμος δεν λειτουργεί, αντιγράψτε αυτό το URL στον browser σας:<br/>
          ${link}
        </p>
      </div>
      <div style="background:#f5f5f5;padding:15px;text-align:center;font-size:12px;color:#999">
        &copy; ${new Date().getFullYear()} stamp.gr - Καπετάν Χρονά 17, Νέο Ψυχικό 11525
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: FROM,
    to: email,
    subject: "Σύνδεση στο Stamp.gr",
    html,
  });
}

export async function sendOrderConfirmation(data: OrderEmailData) {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#00a0e3;padding:20px;text-align:center">
        <a href="https://www.stamp.gr"><img src="https://www.stamp.gr/images/stamp%20logo%20white.svg" alt="Stamp.gr - Σφραγίδες Online" style="height:40px" /></a>
      </div>
      <div style="padding:20px">
        <h2 style="color:#333">Επιβεβαίωση Παραγγελίας</h2>
        <p>Αγαπητέ/ή ${data.customerName},</p>
        <p>Η παραγγελία σας <strong>${data.orderNumber}</strong> καταχωρήθηκε επιτυχώς.</p>

        <table style="width:100%;border-collapse:collapse;margin:20px 0">
          <thead>
            <tr style="background:#f5f5f5">
              <th style="padding:8px;text-align:left">Προϊόν</th>
              <th style="padding:8px;text-align:center">Ποσ.</th>
              <th style="padding:8px;text-align:right">Τιμή</th>
            </tr>
          </thead>
          <tbody>
            ${orderItemsHtml(data.items)}
          </tbody>
        </table>

        <table style="width:100%;margin:10px 0">
          <tr><td style="padding:4px">Υποσύνολο:</td><td style="text-align:right;padding:4px">${formatPrice(data.subtotal)}</td></tr>
          <tr><td style="padding:4px">Αποστολή:</td><td style="text-align:right;padding:4px">${data.shippingCost === 0 ? "Δωρεάν" : formatPrice(data.shippingCost)}</td></tr>
          <tr style="font-weight:bold;font-size:18px"><td style="padding:8px 4px;border-top:2px solid #333">Σύνολο:</td><td style="text-align:right;padding:8px 4px;border-top:2px solid #333">${formatPrice(data.totalAmount)}</td></tr>
        </table>

        <div style="background:#f9f9f9;padding:15px;border-radius:8px;margin:20px 0">
          <p style="margin:0 0 5px"><strong>Τρόπος πληρωμής:</strong> ${paymentLabels[data.paymentMethod] || data.paymentMethod}</p>
          <p style="margin:0"><strong>Αποστολή:</strong> ${data.shippingAddress === "Παραλαβή από κατάστημα" ? "Παραλαβή από κατάστημα — Καπετάν Χρονά 17, Αθήνα 11525" : `${data.shippingAddress}, ${data.shippingCity} ${data.shippingZip}`}</p>
        </div>

        ${
          data.paymentMethod === "bank_transfer"
            ? `<div style="background:#fff8e1;padding:15px;border-radius:8px;border:1px solid #ffe082;margin:20px 0">
                <p style="margin:0 0 5px"><strong>Στοιχεία Τραπεζικής Κατάθεσης:</strong></p>
                ${data.bankName ? `<p style="margin:0 0 3px">Τράπεζα: <strong>${data.bankName}</strong></p>` : ""}
                ${data.bankIban ? `<p style="margin:0 0 3px">IBAN: <strong>${data.bankIban}</strong></p>` : ""}
                ${data.bankBeneficiary ? `<p style="margin:0 0 3px">Δικαιούχος: <strong>${data.bankBeneficiary}</strong></p>` : ""}
                <p style="margin:5px 0 0">Αιτιολογία κατάθεσης: <strong>${data.orderNumber}</strong></p>
              </div>`
            : ""
        }

        <p style="color:#666;font-size:14px">
          Θα ενημερωθείτε με email για την πορεία της παραγγελίας σας.<br/>
          Για οποιαδήποτε απορία: <a href="mailto:orders@stamp.gr">orders@stamp.gr</a> | 210 67 28 760
        </p>
      </div>
      <div style="background:#f5f5f5;padding:15px;text-align:center;font-size:12px;color:#999">
        &copy; ${new Date().getFullYear()} stamp.gr - Καπετάν Χρονά 17, Νέο Ψυχικό 11525
      </div>
    </div>
  `;

  // Generate PDF attachments from printSvg (outlined SVGs)
  const attachments: { filename: string; content: Buffer; contentType: string }[] = [];
  for (let i = 0; i < data.items.length; i++) {
    const item = data.items[i];
    if (item.printSvg) {
      try {
        const { svgToPdfBuffer } = await import("@/lib/svg-to-pdf");
        const pdfBuffer = await svgToPdfBuffer(item.printSvg);
        attachments.push({
          filename: `maketa-${item.stampModelId}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        });
      } catch (err) {
        console.error(`Failed to generate PDF for item ${item.stampModelId}:`, err);
      }
    }
  }

  // Send to customer (with PDF attachments)
  await transporter.sendMail({
    from: FROM,
    to: data.customerEmail,
    subject: `Επιβεβαίωση Παραγγελίας ${data.orderNumber} | stamp.gr`,
    html,
    attachments,
  });

  // Send notification to admin
  await transporter.sendMail({
    from: FROM,
    to: ADMIN_EMAIL,
    subject: `Νέα Παραγγελία ${data.orderNumber} - ${data.customerName}`,
    html: `
      <h2>Νέα Παραγγελία: ${data.orderNumber}</h2>
      <p><strong>Πελάτης:</strong> ${data.customerName} (${data.customerEmail})</p>
      <p><strong>Σύνολο:</strong> ${formatPrice(data.totalAmount)}</p>
      <p><strong>Πληρωμή:</strong> ${paymentLabels[data.paymentMethod] || data.paymentMethod}</p>
      <p><strong>Αποστολή:</strong> ${data.shippingAddress}, ${data.shippingCity} ${data.shippingZip}</p>
      <p><strong>Αντικείμενα:</strong> ${data.items.length}</p>
    `,
  });
}

export async function sendOrderStatusUpdate(
  customerEmail: string,
  customerName: string,
  orderNumber: string,
  status: string,
  trackingNumber?: string,
  options?: { paymentMethod?: string; shippingMethod?: string },
) {
  const isPickupCompleted = status === "completed" && options?.shippingMethod === "pickup";

  const statusLabels: Record<string, string> = {
    processing: "Σε επεξεργασία",
    completed: "Ολοκληρώθηκε",
    cancelled: "Ακυρώθηκε",
  };

  const subject = isPickupCompleted
    ? `Η παραγγελία σας είναι έτοιμη για παραλαβή | stamp.gr`
    : `Ενημέρωση Παραγγελίας ${orderNumber} | stamp.gr`;

  const trackingHtml = trackingNumber
    ? `<p><strong>Αριθμός αποστολής:</strong> ${trackingNumber}</p>`
    : "";

  const bodyHtml = isPickupCompleted
    ? `<h2>Η παραγγελία σας είναι έτοιμη!</h2>
          <p>Αγαπητέ/ή ${customerName},</p>
          <p>Η παραγγελία σας <strong>${orderNumber}</strong> είναι έτοιμη! Μπορείτε να την παραλάβετε από το κατάστημά μας.</p>
          <div style="background:#f0fdf4;padding:15px;border-radius:8px;border:1px solid #bbf7d0;margin:20px 0">
            <p style="margin:0 0 5px"><strong>Διεύθυνση:</strong> Καπετάν Χρονά 17, Αθήνα (Ελληνορώσων) 11525</p>
            <p style="margin:0"><strong>Ωράριο:</strong> Δευ-Παρ 09:00-17:00</p>
          </div>`
    : `<h2>Ενημέρωση Παραγγελίας</h2>
          <p>Αγαπητέ/ή ${customerName},</p>
          <p>Η παραγγελία σας <strong>${orderNumber}</strong> ενημερώθηκε σε: <strong>${statusLabels[status] || status}</strong></p>
          ${trackingHtml}`;

  await transporter.sendMail({
    from: FROM,
    to: customerEmail,
    subject,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <div style="background:#00a0e3;padding:20px;text-align:center">
          <a href="https://www.stamp.gr"><img src="https://www.stamp.gr/images/stamp%20logo%20white.svg" alt="Stamp.gr - Σφραγίδες Online" style="height:40px" /></a>
        </div>
        <div style="padding:20px">
          ${bodyHtml}
          <p style="color:#666;font-size:14px">
            Για οποιαδήποτε απορία: <a href="mailto:orders@stamp.gr">orders@stamp.gr</a> | 210 67 28 760
          </p>
        </div>
        <div style="background:#f5f5f5;padding:15px;text-align:center;font-size:12px;color:#999">
          &copy; ${new Date().getFullYear()} stamp.gr - Καπετάν Χρονά 17, Νέο Ψυχικό 11525
        </div>
      </div>
    `,
  });
}
