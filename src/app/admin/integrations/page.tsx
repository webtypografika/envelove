"use client";

import { useState, useEffect, useCallback } from "react";

interface IntegrationGroup {
  title: string;
  description: string;
  fields: { key: string; label: string; type?: string; placeholder?: string }[];
}

const integrations: IntegrationGroup[] = [
  {
    title: "SMTP (Email)",
    description: "Ρυθμίσεις αποστολής email για παραγγελίες και επικοινωνία.",
    fields: [
      { key: "SMTP_HOST", label: "Host", placeholder: "smtp.gmail.com" },
      { key: "SMTP_PORT", label: "Port", placeholder: "587" },
      { key: "SMTP_USER", label: "Username", placeholder: "email@envelove.gr" },
      { key: "SMTP_PASS", label: "Password", type: "password" },
      { key: "CONTACT_EMAIL", label: "Email παραγγελιών", placeholder: "info@envelove.gr" },
    ],
  },
  {
    title: "Viva Wallet",
    description: "Πληρωμές με κάρτα μέσω Viva Wallet Smart Checkout.",
    fields: [
      { key: "VIVA_CLIENT_ID", label: "Client ID" },
      { key: "VIVA_CLIENT_SECRET", label: "Client Secret", type: "password" },
      { key: "VIVA_MERCHANT_ID", label: "Merchant ID" },
      { key: "VIVA_SOURCE_CODE", label: "Source Code" },
      { key: "VIVA_ENV", label: "Περιβάλλον", placeholder: "demo ή production" },
    ],
  },
  {
    title: "PayPal",
    description: "Πληρωμές μέσω PayPal Checkout.",
    fields: [
      { key: "PAYPAL_CLIENT_ID", label: "Client ID" },
      { key: "PAYPAL_CLIENT_SECRET", label: "Client Secret", type: "password" },
      { key: "PAYPAL_ENV", label: "Περιβάλλον", placeholder: "sandbox ή production" },
    ],
  },
  {
    title: "Elorus",
    description: "Αυτόματη έκδοση τιμολογίων μέσω Elorus. Τα IDs βρίσκονται στο Elorus > Ρυθμίσεις > Developers > API.",
    fields: [
      { key: "ELORUS_API_KEY", label: "API Key", type: "password" },
      { key: "ELORUS_ORGANIZATION", label: "Organization ID" },
      { key: "ELORUS_ENV", label: "Περιβάλλον", placeholder: "sandbox ή production" },
      { key: "ELORUS_DOC_TYPE", label: "Τιμολόγιο - Document Type ID", placeholder: "ID τύπου τιμολογίου" },
      { key: "ELORUS_DOC_TYPE_RETAIL", label: "Λιανική - Document Type ID", placeholder: "ID απόδειξης λιανικής" },
      { key: "ELORUS_TAX_ID", label: "Tax ID (ΦΠΑ 24%)", placeholder: "ID φόρου ΦΠΑ 24%" },
      { key: "ELORUS_MYDATA_TYPE", label: "myDATA Τιμολόγιο", placeholder: "1.1 (Τιμολόγιο Πώλησης)" },
      { key: "ELORUS_MYDATA_TYPE_RETAIL", label: "myDATA Λιανική", placeholder: "11.1 (Απόδειξη Λιανικής)" },
      { key: "ELORUS_CLASS_CATEGORY", label: "myDATA Classification Category", placeholder: "category1_1" },
      { key: "ELORUS_CLASS_TYPE", label: "myDATA Classification Type", placeholder: "E3_561_001" },
    ],
  },
  {
    title: "AADE (Αναζήτηση ΑΦΜ)",
    description: "Σύνδεση με ΑΑΔΕ για αυτόματη αναζήτηση στοιχείων επιχείρησης από ΑΦΜ. Τα credentials δημιουργούνται στο myAADE > Μητρώο > Διαχείριση Κλειδιών.",
    fields: [
      { key: "AADE_USERNAME", label: "Username" },
      { key: "AADE_PASSWORD", label: "Password", type: "password" },
      { key: "AADE_AFM", label: "ΑΦΜ (δικό μας)", placeholder: "Το ΑΦΜ της επιχείρησής μας" },
    ],
  },
  {
    title: "NexDay (Hermes) Courier",
    description: "Αυτόματη δημιουργία αποστολών μέσω NexDay API v5.0.",
    fields: [
      { key: "NEXDAY_TOKEN", label: "Bearer Token", type: "password", placeholder: "Από app.nexday.gr > Ρυθμίσεις > API" },
    ],
  },
  {
    title: "ACS Courier",
    description: "Αυτόματη δημιουργία αποστολών ACS.",
    fields: [
      { key: "ACS_API_KEY", label: "API Key", type: "password" },
      { key: "ACS_COMPANY_ID", label: "Company ID" },
      { key: "ACS_PASSWORD", label: "Password", type: "password" },
      { key: "ACS_BILLING_CODE", label: "Billing Code" },
    ],
  },
  {
    title: "ELTA Courier",
    description: "Αυτόματη δημιουργία αποστολών ΕΛΤΑ.",
    fields: [
      { key: "ELTA_USERNAME", label: "Username" },
      { key: "ELTA_PASSWORD", label: "Password", type: "password" },
      { key: "ELTA_API_KEY", label: "API Key", type: "password" },
    ],
  },
  {
    title: "Τραπεζικός Λογαριασμός",
    description: "Στοιχεία τραπεζικού λογαριασμού για πληρωμές με κατάθεση. Εμφανίζονται στο email επιβεβαίωσης και στη σελίδα ολοκλήρωσης.",
    fields: [
      { key: "BANK_NAME", label: "Τράπεζα", placeholder: "π.χ. Eurobank" },
      { key: "BANK_IBAN", label: "IBAN", placeholder: "GR00 0000 0000 0000 0000 0000 000" },
      { key: "BANK_BENEFICIARY", label: "Δικαιούχος", placeholder: "Ονοματεπώνυμο / Επωνυμία" },
    ],
  },
  {
    title: "Google Analytics",
    description: "Παρακολούθηση επισκεπτών.",
    fields: [
      { key: "NEXT_PUBLIC_GA_ID", label: "Measurement ID", placeholder: "G-XXXXXXXXXX" },
    ],
  },
];

export default function AdminIntegrationsPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fetchSettings = useCallback(async () => {
    const res = await fetch("/api/admin/integrations");
    if (res.ok) {
      const data = await res.json();
      setValues(data.settings || {});
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    await fetch("/api/admin/integrations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-700">API & Integrations</h1>
          <p className="text-sm text-gray-400 mt-1">
            Ρυθμίσεις σύνδεσης με εξωτερικές υπηρεσίες.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-blue-600 text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
        >
          {saving ? "Αποθήκευση..." : saved ? "Αποθηκεύτηκε!" : "Αποθήκευση"}
        </button>
      </div>

      <div className="space-y-8">
        {integrations.map((group) => (
          <div key={group.title} className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 text-lg">{group.title}</h2>
            <p className="text-sm text-gray-400 mb-4">{group.description}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {group.fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    {field.label}
                  </label>
                  <input
                    type={field.type || "text"}
                    value={values[field.key] || ""}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <p className="text-sm text-yellow-800">
          <strong>Σημείωση:</strong> Οι ρυθμίσεις αποθηκεύονται στη βάση δεδομένων.
          Για να εφαρμοστούν, χρειάζεται επανεκκίνηση του server (στο production
          θα γίνεται αυτόματα). Τα κλειδιά αποθηκεύονται κρυπτογραφημένα.
        </p>
      </div>
    </div>
  );
}
