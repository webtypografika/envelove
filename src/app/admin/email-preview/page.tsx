"use client";

import { useState } from "react";

const STAGES = [
  {
    id: "confirmation",
    label: "1. Επιβεβαίωση Παραγγελίας",
    description: "Αμέσως μετά την υποβολή",
    variants: ["vivawallet", "bank_transfer", "cod"],
  },
  {
    id: "processing",
    label: "2. Σε Επεξεργασία",
    description: "Μετά πληρωμή (auto) ή αντικαταβολή",
  },
  {
    id: "completed",
    label: "3. Ολοκληρώθηκε",
    description: "Αποστολή courier + tracking number",
  },
  {
    id: "cancelled",
    label: "Ακυρώθηκε",
    description: "Χειροκίνητα από admin",
  },
] as const;

const paymentLabels: Record<string, string> = {
  vivawallet: "Κάρτα (Viva Wallet)",
  paypal: "PayPal",
  cod: "Αντικαταβολή",
  bank_transfer: "Τραπεζική Κατάθεση",
};

const statusLabels: Record<string, string> = {
  processing: "Σε επεξεργασία",
  completed: "Ολοκληρώθηκε",
  cancelled: "Ακυρώθηκε",
};

function formatPrice(n: number) {
  return `${n.toFixed(2)}€`;
}

// Sample data
const sample = {
  orderNumber: "env-1001",
  customerName: "Γιάννης Παπαδόπουλος",
  customerEmail: "giannis@example.com",
  items: [
    { productId: "gamou-classic-01", quantity: 50, unitPrice: 2.5 },
    { productId: "gamou-floral-01", quantity: 30, unitPrice: 3.0 },
  ],
  subtotal: 54.3,
  shippingCost: 0,
  totalAmount: 54.3,
  shippingAddress: "Λεωφ. Κηφισίας 120",
  shippingCity: "Αθήνα",
  shippingZip: "11526",
  bankName: "Eurobank",
  bankIban: "GR12 0260 0150 0000 0020 1234 567",
  bankBeneficiary: "ΣΤΑΜΠ ΙΚΕ",
  trackingNumber: "7012345678",
};

function confirmationHtml(paymentMethod: string) {
  const itemsHtml = sample.items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px;border-bottom:1px solid #eee">${item.productId}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${item.quantity}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:right">${formatPrice(item.unitPrice)}</td>
        </tr>`
    )
    .join("");

  const bankHtml =
    paymentMethod === "bank_transfer"
      ? `<div style="background:#fff8e1;padding:15px;border-radius:8px;border:1px solid #ffe082;margin:20px 0">
          <p style="margin:0 0 5px"><strong>Στοιχεία Τραπεζικής Κατάθεσης:</strong></p>
          <p style="margin:0 0 3px">Τράπεζα: <strong>${sample.bankName}</strong></p>
          <p style="margin:0 0 3px">IBAN: <strong>${sample.bankIban}</strong></p>
          <p style="margin:0 0 3px">Δικαιούχος: <strong>${sample.bankBeneficiary}</strong></p>
          <p style="margin:5px 0 0">Αιτιολογία κατάθεσης: <strong>${sample.orderNumber}</strong></p>
        </div>`
      : "";

  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#00a0e3;padding:20px;text-align:center">
        <a href="https://www.envelove.gr"><img src="https://www.envelove.gr/images/logo-white.svg" alt="Envelove.gr - Προσκλητήρια Online" style="height:40px" /></a>
      </div>
      <div style="padding:20px">
        <h2 style="color:#333">Επιβεβαίωση Παραγγελίας</h2>
        <p>Αγαπητέ/ή ${sample.customerName},</p>
        <p>Η παραγγελία σας <strong>${sample.orderNumber}</strong> καταχωρήθηκε επιτυχώς.</p>

        <table style="width:100%;border-collapse:collapse;margin:20px 0">
          <thead>
            <tr style="background:#f5f5f5">
              <th style="padding:8px;text-align:left">Προϊόν</th>
              <th style="padding:8px;text-align:center">Ποσ.</th>
              <th style="padding:8px;text-align:right">Τιμή</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>

        <table style="width:100%;margin:10px 0">
          <tr><td style="padding:4px">Υποσύνολο:</td><td style="text-align:right;padding:4px">${formatPrice(sample.subtotal)}</td></tr>
          <tr><td style="padding:4px">Αποστολή:</td><td style="text-align:right;padding:4px">${sample.shippingCost === 0 ? "Δωρεάν" : formatPrice(sample.shippingCost)}</td></tr>
          <tr style="font-weight:bold;font-size:18px"><td style="padding:8px 4px;border-top:2px solid #333">Σύνολο:</td><td style="text-align:right;padding:8px 4px;border-top:2px solid #333">${formatPrice(sample.totalAmount)}</td></tr>
        </table>

        <div style="background:#f9f9f9;padding:15px;border-radius:8px;margin:20px 0">
          <p style="margin:0 0 5px"><strong>Τρόπος πληρωμής:</strong> ${paymentLabels[paymentMethod] || paymentMethod}</p>
          <p style="margin:0"><strong>Αποστολή:</strong> ${sample.shippingAddress}, ${sample.shippingCity} ${sample.shippingZip}</p>
        </div>

        ${bankHtml}

        <p style="color:#666;font-size:14px">
          Θα ενημερωθείτε με email για την πορεία της παραγγελίας σας.<br/>
          Για οποιαδήποτε απορία: <a href="mailto:info@envelove.gr">info@envelove.gr</a> | 210 67 28 760
        </p>
      </div>
      <div style="background:#f5f5f5;padding:15px;text-align:center;font-size:12px;color:#999">
        &copy; ${new Date().getFullYear()} envelove.gr - Καπετάν Χρονά 17, Νέο Ψυχικό 11525
      </div>
    </div>
  `;
}

function statusUpdateHtml(status: string, trackingNumber?: string) {
  const trackingHtml = trackingNumber
    ? `<p><strong>Αριθμός αποστολής:</strong> ${trackingNumber}</p>`
    : "";

  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#00a0e3;padding:20px;text-align:center">
        <a href="https://www.envelove.gr"><img src="https://www.envelove.gr/images/logo-white.svg" alt="Envelove.gr - Προσκλητήρια Online" style="height:40px" /></a>
      </div>
      <div style="padding:20px">
        <h2>Ενημέρωση Παραγγελίας</h2>
        <p>Αγαπητέ/ή ${sample.customerName},</p>
        <p>Η παραγγελία σας <strong>${sample.orderNumber}</strong> ενημερώθηκε σε: <strong>${statusLabels[status] || status}</strong></p>
        ${trackingHtml}
        <p style="color:#666;font-size:14px">
          Για οποιαδήποτε απορία: <a href="mailto:info@envelove.gr">info@envelove.gr</a> | 210 67 28 760
        </p>
      </div>
      <div style="background:#f5f5f5;padding:15px;text-align:center;font-size:12px;color:#999">
        &copy; ${new Date().getFullYear()} envelove.gr - Καπετάν Χρονά 17, Νέο Ψυχικό 11525
      </div>
    </div>
  `;
}

export default function EmailPreviewPage() {
  const [activeStage, setActiveStage] = useState("confirmation");
  const [paymentVariant, setPaymentVariant] = useState("vivawallet");

  let html = "";
  let subject = "";
  let trigger = "";

  switch (activeStage) {
    case "confirmation":
      html = confirmationHtml(paymentVariant);
      subject = `Επιβεβαίωση Παραγγελίας ${sample.orderNumber} | envelove.gr`;
      trigger =
        paymentVariant === "cod"
          ? "Αυτόματα μετά την υποβολή — status: processing"
          : paymentVariant === "bank_transfer"
          ? "Αυτόματα μετά την υποβολή — status: pending (αναμονή κατάθεσης)"
          : "Αυτόματα μετά την υποβολή — status: pending (αναμονή πληρωμής)";
      break;
    case "processing":
      html = statusUpdateHtml("processing");
      subject = `Ενημέρωση Παραγγελίας ${sample.orderNumber} | envelove.gr`;
      trigger = "Αυτόματα μετά πληρωμή Viva/PayPal, ή χειροκίνητα (κατάθεση)";
      break;
    case "completed":
      html = statusUpdateHtml("completed", sample.trackingNumber);
      subject = `Ενημέρωση Παραγγελίας ${sample.orderNumber} | envelove.gr`;
      trigger = "Αυτόματα μετά δημιουργία αποστολής courier";
      break;
    case "cancelled":
      html = statusUpdateHtml("cancelled");
      subject = `Ενημέρωση Παραγγελίας ${sample.orderNumber} | envelove.gr`;
      trigger = "Χειροκίνητα από admin";
      break;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-700 mb-2">Email Preview</h1>
      <p className="text-sm text-gray-400 mb-6">Προεπισκόπηση emails που λαμβάνει ο πελάτης σε κάθε στάδιο</p>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar: stages */}
        <div className="space-y-2">
          {STAGES.map((stage) => (
            <button
              key={stage.id}
              onClick={() => setActiveStage(stage.id)}
              className={`w-full text-left px-4 py-3 rounded-xl border transition ${
                activeStage === stage.id
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300 bg-white"
              }`}
            >
              <div className={`text-sm font-medium ${activeStage === stage.id ? "text-blue-700" : "text-gray-700"}`}>
                {stage.label}
              </div>
              <div className="text-xs text-gray-400">{stage.description}</div>
            </button>
          ))}
        </div>

        {/* Email preview */}
        <div className="lg:col-span-3">
          {/* Meta info */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 mb-4 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-400 w-20">Subject:</span>
              <span className="font-medium text-gray-700">{subject}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-400 w-20">To:</span>
              <span className="text-gray-600">{sample.customerEmail}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-400 w-20">Trigger:</span>
              <span className="text-gray-600">{trigger}</span>
            </div>

            {/* Payment variant selector for confirmation */}
            {activeStage === "confirmation" && (
              <div className="flex items-center gap-2 text-sm pt-2 border-t border-gray-200">
                <span className="text-gray-400 w-20">Πληρωμή:</span>
                <div className="flex gap-1">
                  {["vivawallet", "bank_transfer", "cod"].map((pm) => (
                    <button
                      key={pm}
                      onClick={() => setPaymentVariant(pm)}
                      className={`px-3 py-1 rounded-lg text-xs transition ${
                        paymentVariant === pm
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {paymentLabels[pm]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Email HTML render */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <iframe
              srcDoc={`<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:20px;background:#f0f0f0">${html}</body></html>`}
              className="w-full border-0"
              style={{ minHeight: 600 }}
              title="Email preview"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
