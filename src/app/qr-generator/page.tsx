"use client";

import { useState, useCallback, type ReactNode } from "react";
import QRCode from "qrcode";

/* ───────────── Types ───────────── */

type QrTab = "url" | "vcard" | "wifi" | "email" | "phone" | "sms" | "text";

interface VCardData {
  firstName: string;
  lastName: string;
  company: string;
  phone: string;
  email: string;
  website: string;
  street: string;
  city: string;
  zip: string;
}

interface WifiData {
  ssid: string;
  password: string;
  encryption: "WPA" | "WEP" | "nopass";
}

interface EmailData {
  address: string;
  subject: string;
  body: string;
}

interface SmsData {
  phone: string;
  message: string;
}

/* ───────────── SVG Icon helpers ───────────── */

const IconUrl = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="10" cy="10" r="8"/>
    <path d="M2 10h16"/>
    <path d="M10 2c2.5 2.5 4 5.2 4 8s-1.5 5.5-4 8c-2.5-2.5-4-5.2-4-8s1.5-5.5 4-8z"/>
  </svg>
);

const IconVcard = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="16" height="14" rx="2"/>
    <circle cx="8" cy="9" r="2.5"/>
    <path d="M4 15c0-2 1.8-3 4-3s4 1 4 3"/>
    <path d="M13 8h3"/>
    <path d="M14 11h2"/>
  </svg>
);

const IconWifi = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 7c4.5-4 11.5-4 16 0"/>
    <path d="M5 10.5c3-2.8 7-2.8 10 0"/>
    <path d="M8 14c1.5-1.5 3.5-1.5 5 0"/>
    <circle cx="10.5" cy="16.5" r="0.8" fill="currentColor" stroke="none"/>
  </svg>
);

const IconEmail = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="16" height="12" rx="2"/>
    <path d="M2 6l8 5 8-5"/>
  </svg>
);

const IconPhone = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5.5 3H8.5L10 7.5 7.5 9c1.07 2.07 3.43 4.43 5.5 5.5L14.5 12 19 13.5v3c0 1.38-1.12 2.5-2.5 2.5C8.5 19 1 11.5 1 3.5 1 2.12 2.12 1 3.5 1"/>
  </svg>
);

const IconSms = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 3h14a2 2 0 012 2v8a2 2 0 01-2 2H7l-4 3v-3a2 2 0 01-2-2V5a2 2 0 012-2z"/>
    <path d="M7 9h0M10 9h0M13 9h0" strokeWidth="2.5"/>
  </svg>
);

const IconText = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="2" width="14" height="16" rx="2"/>
    <path d="M7 6h6"/>
    <path d="M7 10h6"/>
    <path d="M7 14h4"/>
  </svg>
);

/* ───────────── Tab config ───────────── */

const tabs: { key: QrTab; label: string; icon: ReactNode }[] = [
  { key: "url", label: "URL", icon: <IconUrl /> },
  { key: "vcard", label: "vCard", icon: <IconVcard /> },
  { key: "wifi", label: "Wi-Fi", icon: <IconWifi /> },
  { key: "email", label: "Email", icon: <IconEmail /> },
  { key: "phone", label: "Τηλέφωνο", icon: <IconPhone /> },
  { key: "sms", label: "SMS", icon: <IconSms /> },
  { key: "text", label: "Κείμενο", icon: <IconText /> },
];

/* ───────────── Encode helpers ───────────── */

function encodeVCard(d: VCardData): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${d.lastName};${d.firstName};;;`,
    `FN:${d.firstName} ${d.lastName}`,
  ];
  if (d.company) lines.push(`ORG:${d.company}`);
  if (d.phone) lines.push(`TEL:${d.phone}`);
  if (d.email) lines.push(`EMAIL:${d.email}`);
  if (d.website) lines.push(`URL:${d.website}`);
  if (d.street || d.city || d.zip)
    lines.push(`ADR:;;${d.street};${d.city};;${d.zip};`);
  lines.push("END:VCARD");
  return lines.join("\n");
}

function encodeWifi(d: WifiData): string {
  return `WIFI:S:${d.ssid};T:${d.encryption};P:${d.password};;`;
}

function encodeEmail(d: EmailData): string {
  const params = new URLSearchParams();
  if (d.subject) params.set("subject", d.subject);
  if (d.body) params.set("body", d.body);
  const qs = params.toString();
  return `mailto:${d.address}${qs ? "?" + qs : ""}`;
}

/* ───────────── FAQ data ───────────── */

const faqItems = [
  {
    question: "Τι είναι ένα QR Code;",
    answer:
      "Το QR Code (Quick Response Code) είναι ένας δισδιάστατος γραμμωτός κώδικας που μπορεί να αποθηκεύσει πληροφορίες όπως URLs, κείμενο, στοιχεία επαφής και πολλά άλλα. Σαρώνεται εύκολα με την κάμερα του smartphone.",
  },
  {
    question: "Πώς φτιάχνω ένα QR Code;",
    answer:
      "Επιλέξτε τον τύπο QR Code που θέλετε (URL, vCard, Wi-Fi κ.ά.), συμπληρώστε τα στοιχεία, προσαρμόστε χρώματα και μέγεθος, και κατεβάστε το QR Code σε PNG ή αντιγράψτε ως SVG.",
  },
  {
    question: "Τι τύπους QR Code μπορώ να δημιουργήσω;",
    answer:
      "Μπορείτε να δημιουργήσετε QR codes για URL/website, κάρτα επαφής (vCard), σύνδεση Wi-Fi, email, τηλεφωνική κλήση, SMS και ελεύθερο κείμενο.",
  },
  {
    question: "Μπορώ να αλλάξω τα χρώματα του QR Code;",
    answer:
      "Ναι, μπορείτε να επιλέξετε custom χρώμα για το foreground (τα τετραγωνάκια) και το background. Προσέξτε να υπάρχει αρκετή αντίθεση για να σαρώνεται σωστά.",
  },
  {
    question: "Σε τι format μπορώ να κατεβάσω το QR Code;",
    answer:
      "Μπορείτε να κατεβάσετε το QR Code σε μορφή PNG (εικόνα) ή να αντιγράψετε τον κώδικα SVG για χρήση σε vector γραφικά και εκτυπώσεις.",
  },
  {
    question: "Τι είναι το Error Correction Level;",
    answer:
      "Το Error Correction Level καθορίζει πόσο αντοχή έχει το QR Code σε φθορά. Τα επίπεδα είναι L (7%), M (15%), Q (25%) και H (30%). Υψηλότερο επίπεδο σημαίνει μεγαλύτερη αντοχή αλλά και πιο πυκνό QR Code.",
  },
];

/* ───────────── QR type cards ───────────── */

const qrTypeCards: { icon: ReactNode; title: string; desc: string }[] = [
  {
    icon: <IconUrl />,
    title: "URL / Website",
    desc: "Κατευθύνετε χρήστες σε website, landing page ή online κατάστημα.",
  },
  {
    icon: <IconVcard />,
    title: "vCard (Επαφή)",
    desc: "Μοιραστείτε στοιχεία επικοινωνίας — όνομα, τηλέφωνο, email, διεύθυνση.",
  },
  {
    icon: <IconWifi />,
    title: "Wi-Fi",
    desc: "Σύνδεση σε Wi-Fi δίκτυο χωρίς πληκτρολόγηση κωδικού.",
  },
  {
    icon: <IconEmail />,
    title: "Email",
    desc: "Προσυμπληρωμένο email με παραλήπτη, θέμα και μήνυμα.",
  },
  {
    icon: <IconPhone />,
    title: "Τηλέφωνο",
    desc: "Άμεση κλήση τηλεφώνου με ένα σάρωμα.",
  },
  {
    icon: <IconSms />,
    title: "SMS",
    desc: "Αποστολή SMS με προκαθορισμένο αριθμό και μήνυμα.",
  },
  {
    icon: <IconText />,
    title: "Κείμενο",
    desc: "Ελεύθερο κείμενο — σημειώσεις, κωδικοί, οδηγίες.",
  },
];

/* ───────────── Component ───────────── */

export default function QrGeneratorPage() {
  const [activeTab, setActiveTab] = useState<QrTab>("url");

  // Form states
  const [url, setUrl] = useState("");
  const [vcard, setVcard] = useState<VCardData>({
    firstName: "",
    lastName: "",
    company: "",
    phone: "",
    email: "",
    website: "",
    street: "",
    city: "",
    zip: "",
  });
  const [wifi, setWifi] = useState<WifiData>({
    ssid: "",
    password: "",
    encryption: "WPA",
  });
  const [emailData, setEmailData] = useState<EmailData>({
    address: "",
    subject: "",
    body: "",
  });
  const [phone, setPhone] = useState("");
  const [sms, setSms] = useState<SmsData>({ phone: "", message: "" });
  const [text, setText] = useState("");

  // QR options
  const [size, setSize] = useState(300);
  const [errorLevel, setErrorLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");

  // Preview
  const [preview, setPreview] = useState<string | null>(null);

  /* ── Get encoded data from active tab ── */
  const getEncodedData = useCallback((): string => {
    switch (activeTab) {
      case "url":
        return url;
      case "vcard":
        return encodeVCard(vcard);
      case "wifi":
        return encodeWifi(wifi);
      case "email":
        return encodeEmail(emailData);
      case "phone":
        return `tel:${phone}`;
      case "sms":
        return `SMSTO:${sms.phone}:${sms.message}`;
      case "text":
        return text;
    }
  }, [activeTab, url, vcard, wifi, emailData, phone, sms, text]);

  /* ── Generate QR ── */
  const generate = useCallback(
    async (
      data: string,
      w: number,
      level: "L" | "M" | "Q" | "H",
      fg: string,
      bg: string
    ) => {
      if (!data.trim()) {
        setPreview(null);
        return;
      }
      try {
        const dataUrl = await QRCode.toDataURL(data, {
          width: w,
          margin: 2,
          color: { dark: fg, light: bg },
          errorCorrectionLevel: level,
        });
        setPreview(dataUrl);
      } catch {
        setPreview(null);
      }
    },
    []
  );

  /* ── Regenerate whenever anything changes ── */
  const regenerate = useCallback(() => {
    const data = getEncodedData();
    generate(data, size, errorLevel, fgColor, bgColor);
  }, [getEncodedData, generate, size, errorLevel, fgColor, bgColor]);

  /* ── Wrapper that updates state then regenerates ── */
  const updateAndRegenerate = <T,>(setter: (v: T) => void) => {
    return (value: T) => {
      setter(value);
      // Use setTimeout(0) to let React batch state updates
      setTimeout(() => {
        regenerate();
      }, 0);
    };
  };

  /* ── Direct regenerate for option changes ── */
  const handleSizeChange = (value: number) => {
    setSize(value);
    const data = getEncodedData();
    generate(data, value, errorLevel, fgColor, bgColor);
  };

  const handleErrorLevelChange = (value: "L" | "M" | "Q" | "H") => {
    setErrorLevel(value);
    const data = getEncodedData();
    generate(data, size, value, fgColor, bgColor);
  };

  const handleFgColorChange = (value: string) => {
    setFgColor(value);
    const data = getEncodedData();
    generate(data, size, errorLevel, value, bgColor);
  };

  const handleBgColorChange = (value: string) => {
    setBgColor(value);
    const data = getEncodedData();
    generate(data, size, errorLevel, fgColor, value);
  };

  /* ── Download / Copy ── */
  const handleDownload = () => {
    if (!preview) return;
    const link = document.createElement("a");
    link.download = "qrcode.png";
    link.href = preview;
    link.click();
  };

  const handleDownloadSvg = async () => {
    const data = getEncodedData();
    if (!data.trim()) return;
    try {
      const svg = await QRCode.toString(data, {
        type: "svg",
        width: size,
        margin: 2,
        color: { dark: fgColor, light: bgColor },
        errorCorrectionLevel: errorLevel,
      });
      const blob = new Blob([svg], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = "qrcode.svg";
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      // silently fail
    }
  };

  /* ── Tab change ── */
  const handleTabChange = (tab: QrTab) => {
    setActiveTab(tab);
    setPreview(null);
  };

  /* ── Input class helper ── */
  const inputClass =
    "w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none";

  /* ── Render tab form fields ── */
  const renderTabFields = () => {
    switch (activeTab) {
      case "url":
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                generate(e.target.value, size, errorLevel, fgColor, bgColor);
              }}
              placeholder="https://www.stamp.gr"
              className={inputClass}
            />
          </div>
        );

      case "vcard":
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Όνομα
                </label>
                <input
                  type="text"
                  value={vcard.firstName}
                  onChange={(e) => {
                    const v = { ...vcard, firstName: e.target.value };
                    setVcard(v);
                    generate(encodeVCard(v), size, errorLevel, fgColor, bgColor);
                  }}
                  placeholder="Γιάννης"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Επώνυμο
                </label>
                <input
                  type="text"
                  value={vcard.lastName}
                  onChange={(e) => {
                    const v = { ...vcard, lastName: e.target.value };
                    setVcard(v);
                    generate(encodeVCard(v), size, errorLevel, fgColor, bgColor);
                  }}
                  placeholder="Παπαδόπουλος"
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Εταιρεία
              </label>
              <input
                type="text"
                value={vcard.company}
                onChange={(e) => {
                  const v = { ...vcard, company: e.target.value };
                  setVcard(v);
                  generate(encodeVCard(v), size, errorLevel, fgColor, bgColor);
                }}
                placeholder="Stamp.gr"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Τηλέφωνο
                </label>
                <input
                  type="tel"
                  value={vcard.phone}
                  onChange={(e) => {
                    const v = { ...vcard, phone: e.target.value };
                    setVcard(v);
                    generate(encodeVCard(v), size, errorLevel, fgColor, bgColor);
                  }}
                  placeholder="+30 210 6728760"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={vcard.email}
                  onChange={(e) => {
                    const v = { ...vcard, email: e.target.value };
                    setVcard(v);
                    generate(encodeVCard(v), size, errorLevel, fgColor, bgColor);
                  }}
                  placeholder="info@stamp.gr"
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Website
              </label>
              <input
                type="url"
                value={vcard.website}
                onChange={(e) => {
                  const v = { ...vcard, website: e.target.value };
                  setVcard(v);
                  generate(encodeVCard(v), size, errorLevel, fgColor, bgColor);
                }}
                placeholder="https://www.stamp.gr"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Διεύθυνση
              </label>
              <input
                type="text"
                value={vcard.street}
                onChange={(e) => {
                  const v = { ...vcard, street: e.target.value };
                  setVcard(v);
                  generate(encodeVCard(v), size, errorLevel, fgColor, bgColor);
                }}
                placeholder="Οδός, Αριθμός"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Πόλη
                </label>
                <input
                  type="text"
                  value={vcard.city}
                  onChange={(e) => {
                    const v = { ...vcard, city: e.target.value };
                    setVcard(v);
                    generate(encodeVCard(v), size, errorLevel, fgColor, bgColor);
                  }}
                  placeholder="Αθήνα"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Τ.Κ.
                </label>
                <input
                  type="text"
                  value={vcard.zip}
                  onChange={(e) => {
                    const v = { ...vcard, zip: e.target.value };
                    setVcard(v);
                    generate(encodeVCard(v), size, errorLevel, fgColor, bgColor);
                  }}
                  placeholder="15451"
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        );

      case "wifi":
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Όνομα Δικτύου (SSID)
              </label>
              <input
                type="text"
                value={wifi.ssid}
                onChange={(e) => {
                  const w = { ...wifi, ssid: e.target.value };
                  setWifi(w);
                  generate(encodeWifi(w), size, errorLevel, fgColor, bgColor);
                }}
                placeholder="MyNetwork"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Κωδικός
              </label>
              <input
                type="text"
                value={wifi.password}
                onChange={(e) => {
                  const w = { ...wifi, password: e.target.value };
                  setWifi(w);
                  generate(encodeWifi(w), size, errorLevel, fgColor, bgColor);
                }}
                placeholder="password123"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Κρυπτογράφηση
              </label>
              <div className="flex gap-2">
                {(["WPA", "WEP", "nopass"] as const).map((enc) => (
                  <button
                    key={enc}
                    onClick={() => {
                      const w = { ...wifi, encryption: enc };
                      setWifi(w);
                      generate(
                        encodeWifi(w),
                        size,
                        errorLevel,
                        fgColor,
                        bgColor
                      );
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      wifi.encryption === enc
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {enc === "nopass" ? "Χωρίς" : enc}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case "email":
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Παραλήπτη
              </label>
              <input
                type="email"
                value={emailData.address}
                onChange={(e) => {
                  const d = { ...emailData, address: e.target.value };
                  setEmailData(d);
                  generate(encodeEmail(d), size, errorLevel, fgColor, bgColor);
                }}
                placeholder="orders@stamp.gr"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Θέμα
              </label>
              <input
                type="text"
                value={emailData.subject}
                onChange={(e) => {
                  const d = { ...emailData, subject: e.target.value };
                  setEmailData(d);
                  generate(encodeEmail(d), size, errorLevel, fgColor, bgColor);
                }}
                placeholder="Ενδιαφέρομαι για σφραγίδα"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Μήνυμα
              </label>
              <textarea
                value={emailData.body}
                onChange={(e) => {
                  const d = { ...emailData, body: e.target.value };
                  setEmailData(d);
                  generate(encodeEmail(d), size, errorLevel, fgColor, bgColor);
                }}
                placeholder="Γράψτε το μήνυμά σας..."
                rows={3}
                className={inputClass + " resize-none"}
              />
            </div>
          </div>
        );

      case "phone":
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Τηλέφωνο
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                generate(
                  `tel:${e.target.value}`,
                  size,
                  errorLevel,
                  fgColor,
                  bgColor
                );
              }}
              placeholder="+30 210 6728760"
              className={inputClass}
            />
          </div>
        );

      case "sms":
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Τηλέφωνο Παραλήπτη
              </label>
              <input
                type="tel"
                value={sms.phone}
                onChange={(e) => {
                  const s = { ...sms, phone: e.target.value };
                  setSms(s);
                  generate(
                    `SMSTO:${s.phone}:${s.message}`,
                    size,
                    errorLevel,
                    fgColor,
                    bgColor
                  );
                }}
                placeholder="+30 6900000000"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Μήνυμα
              </label>
              <textarea
                value={sms.message}
                onChange={(e) => {
                  const s = { ...sms, message: e.target.value };
                  setSms(s);
                  generate(
                    `SMSTO:${s.phone}:${s.message}`,
                    size,
                    errorLevel,
                    fgColor,
                    bgColor
                  );
                }}
                placeholder="Γράψτε το SMS σας..."
                rows={3}
                className={inputClass + " resize-none"}
              />
            </div>
          </div>
        );

      case "text":
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Κείμενο
            </label>
            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                generate(e.target.value, size, errorLevel, fgColor, bgColor);
              }}
              placeholder="Γράψτε οτιδήποτε..."
              rows={4}
              className={inputClass + " resize-none"}
            />
          </div>
        );
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-bold mb-4 text-gray-700">
        QR Code Generator
      </h1>
      <p className="text-gray-500 text-lg mb-10 max-w-2xl">
        Δημιουργήστε δωρεάν QR codes για URL, vCard, Wi-Fi, Email, Τηλέφωνο,
        SMS ή κείμενο. Κατεβάστε σε PNG ή αντιγράψτε ως SVG.
      </p>

      {/* ── Tabs ── */}
      <div className="flex flex-wrap gap-1 mb-8 bg-gray-100 p-1 rounded-xl">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabChange(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
              activeTab === tab.key
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
            }`}
          >
            <span>{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* ── Controls ── */}
        <div className="space-y-6">
          {/* Tab-specific fields */}
          {renderTabFields()}

          {/* Color pickers */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Χρώμα QR
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => handleFgColorChange(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border border-gray-300"
                />
                <input
                  type="text"
                  value={fgColor}
                  onChange={(e) => handleFgColorChange(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  maxLength={7}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Χρώμα Φόντου
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => handleBgColorChange(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border border-gray-300"
                />
                <input
                  type="text"
                  value={bgColor}
                  onChange={(e) => handleBgColorChange(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  maxLength={7}
                />
              </div>
            </div>
          </div>

          {/* Size slider */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Μέγεθος: {size}px
            </label>
            <input
              type="range"
              min={100}
              max={800}
              step={50}
              value={size}
              onChange={(e) => handleSizeChange(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-400">
              <span>100px</span>
              <span>800px</span>
            </div>
          </div>

          {/* Error level */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Επίπεδο Διόρθωσης Σφαλμάτων
            </label>
            <div className="flex gap-2">
              {(["L", "M", "Q", "H"] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => handleErrorLevelChange(level)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    errorLevel === level
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {level}
                  <span className="block text-xs opacity-70">
                    {level === "L" && "7%"}
                    {level === "M" && "15%"}
                    {level === "Q" && "25%"}
                    {level === "H" && "30%"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Download / Copy buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleDownload}
              disabled={!preview}
              className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              PNG
            </button>
            <button
              onClick={handleDownloadSvg}
              disabled={!getEncodedData().trim()}
              className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              SVG
            </button>
          </div>
        </div>

        {/* ── Preview ── */}
        <div className="flex flex-col items-center">
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            {preview ? (
              <img
                src={preview}
                alt="Προεπισκόπηση QR Code - Δωρεάν QR Generator από το Stamp.gr"
                className="max-w-full"
                style={{
                  width: Math.min(size, 400),
                  height: Math.min(size, 400),
                }}
              />
            ) : (
              <div
                className="border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400 text-center px-4"
                style={{ width: 300, height: 300 }}
              >
                Συμπληρώστε τα στοιχεία για να δημιουργήσετε QR Code
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ═══════════════ SEO Content ═══════════════ */}

      {/* What are QR Codes */}
      <section className="mt-20">
        <h2 className="text-2xl font-bold text-gray-700 mb-6">
          Τι είναι τα QR Codes;
        </h2>
        <div className="prose prose-gray max-w-none text-gray-600 space-y-4">
          <p>
            Τα QR Codes (Quick Response Codes) είναι δισδιάστατοι γραμμωτοί
            κώδικες που μπορούν να αποθηκεύσουν ποικίλες πληροφορίες — από
            απλούς συνδέσμους μέχρι πλήρη στοιχεία επαφής, κωδικούς Wi-Fi και
            μηνύματα. Δημιουργήθηκαν το 1994 από την ιαπωνική εταιρεία Denso
            Wave και σήμερα χρησιμοποιούνται παγκοσμίως σε επιχειρήσεις,
            μάρκετινγκ, εκπαίδευση και καθημερινή ζωή.
          </p>
          <p>
            Ο δωρεάν QR Code Generator μας σας επιτρέπει να δημιουργείτε QR
            codes σε δευτερόλεπτα, χωρίς εγγραφή ή περιορισμούς. Υποστηρίζει 7
            τύπους κωδικών, custom χρώματα, 4 επίπεδα error correction και
            εξαγωγή σε PNG ή SVG. Ιδανικό για επαγγελματικές κάρτες, μενού
            εστιατορίων, packaging προϊόντων ή τοποθέτηση σε σφραγίδες.
          </p>
        </div>
      </section>

      {/* QR Code types grid */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold text-gray-700 mb-6">
          Τύποι QR Code
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {qrTypeCards.map((card) => (
            <div
              key={card.title}
              className="bg-gray-50 rounded-lg p-5 border border-gray-200"
            >
              <span className="text-blue-600">{card.icon}</span>
              <h3 className="font-semibold text-gray-800 mt-2">{card.title}</h3>
              <p className="text-sm text-gray-500 mt-1">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ accordion */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold text-gray-700 mb-6">
          Συχνές Ερωτήσεις
        </h2>
        <div className="max-w-3xl space-y-3">
          {faqItems.map((item) => (
            <details
              key={item.question}
              className="group bg-white border border-gray-200 rounded-lg"
            >
              <summary className="cursor-pointer px-6 py-4 font-medium text-gray-800 flex items-center justify-between list-none">
                {item.question}
                <span className="ml-2 text-gray-400 group-open:rotate-180 transition-transform">
                  &#9660;
                </span>
              </summary>
              <div className="px-6 pb-4 text-gray-600">{item.answer}</div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
