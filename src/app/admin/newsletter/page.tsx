"use client";

import { useState, useEffect } from "react";

const DEFAULT_HTML = `<div style="font-family:'Helvetica Neue',Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:0 0 12px 12px;overflow:hidden">
  <!-- Header -->
  <div style="background:#00a0e3;padding:24px 20px;text-align:center">
    <a href="https://www.envelove.gr"><img src="https://www.envelove.gr/images/logo-white.svg" alt="Envelove.gr" style="height:38px" /></a>
  </div>

  <!-- Hero -->
  <div style="padding:44px 40px 36px;text-align:center;background:#fafcfe">
    <div style="display:inline-block;background:#e8f4fd;border-radius:20px;padding:5px 16px;margin-bottom:16px">
      <span style="color:#00a0e3;font-size:12px;font-weight:600;letter-spacing:0.5px;text-transform:uppercase">Ανανεωμένο</span>
    </div>
    <h1 style="color:#1a1a1a;font-size:28px;margin:0 0 10px;font-weight:800;letter-spacing:-0.5px;line-height:1.2">Το envelove.gr<br/>αλλάζει σελίδα</h1>
    <div style="width:40px;height:3px;background:#00a0e3;margin:16px auto;border-radius:2px"></div>
    <p style="color:#888;font-size:14px;margin:0;line-height:1.5">Πιο γρήγορο, πιο εύχρηστο, πιο σύγχρονο</p>
  </div>

  <!-- Greeting -->
  <div style="padding:32px 40px 8px">
    <p style="color:#333;font-size:15px;line-height:1.8;margin:0">Αγαπητέ/ή <strong>{{name}}</strong>,</p>
    <p style="color:#555;font-size:15px;line-height:1.8;margin:10px 0 0">Με χαρά σας ενημερώνουμε ότι το <strong>envelove.gr</strong> ανανεώθηκε πλήρως. Δείτε τι αλλάζει:</p>
  </div>

  <!-- Feature 1 -->
  <div style="padding:24px 40px">
    <table style="width:100%;background:#fafcfe;border-radius:10px;overflow:hidden"><tr>
      <td style="padding:24px 28px">
        <table style="width:100%"><tr>
          <td style="width:44px;vertical-align:top">
            <div style="width:36px;height:36px;background:#00a0e3;border-radius:50%;text-align:center;line-height:36px;color:#fff;font-size:15px;font-weight:700">1</div>
          </td>
          <td style="vertical-align:top;padding-left:14px">
            <div style="color:#1a1a1a;font-weight:700;font-size:15px;margin-bottom:6px">Ταχύτερη πλοήγηση</div>
            <div style="color:#777;font-size:13px;line-height:1.6">Νέα τεχνολογία με στιγμιαία φόρτωση σελίδων. Ό,τι ψάχνετε, το βρίσκετε αμέσως.</div>
          </td>
        </tr></table>
      </td>
    </tr></table>
  </div>

  <!-- Feature 2: Editor -->
  <div style="padding:0 40px 24px">
    <table style="width:100%;background:#fafcfe;border-radius:10px;overflow:hidden"><tr>
      <td style="padding:24px 28px">
        <table style="width:100%"><tr>
          <td style="width:44px;vertical-align:top">
            <div style="width:36px;height:36px;background:#00a0e3;border-radius:50%;text-align:center;line-height:36px;color:#fff;font-size:15px;font-weight:700">2</div>
          </td>
          <td style="vertical-align:top;padding-left:14px">
            <div style="color:#1a1a1a;font-weight:700;font-size:15px;margin-bottom:6px">Βελτιωμένος σχεδιαστής προσκλητηρίων</div>
            <div style="color:#777;font-size:13px;line-height:1.7;margin-bottom:4px">Σχεδιάστε το προσκλητήριό σας online σε πραγματικό χρόνο:</div>
            <table style="width:100%;margin:8px 0 0"><tr><td style="padding:3px 0;color:#555;font-size:13px">
              <span style="color:#00a0e3;margin-right:6px">&#10003;</span> Επιλογή γραμματοσειράς, μεγέθους &amp; διάταξης
            </td></tr><tr><td style="padding:3px 0;color:#555;font-size:13px">
              <span style="color:#00a0e3;margin-right:6px">&#10003;</span> Προσθήκη λογοτύπου ή εικόνας
            </td></tr><tr><td style="padding:3px 0;color:#555;font-size:13px">
              <span style="color:#00a0e3;margin-right:6px">&#10003;</span> Άμεση προεπισκόπηση αποτελέσματος
            </td></tr></table>
          </td>
        </tr></table>
        <!-- Editor screenshot -->
        <div style="padding:16px 28px 4px">
          <a href="https://www.envelove.gr"><img src="https://www.envelove.gr/images/editor-screenshot.png" alt="Envelove.gr Editor" style="width:100%;border-radius:8px;border:1px solid #e0e0e0;box-shadow:0 2px 8px rgba(0,0,0,0.06)" /></a>
        </div>
      </td>
    </tr></table>
  </div>

  <!-- Feature 3: QR -->
  <div style="padding:0 40px 24px">
    <table style="width:100%;background:#fafcfe;border-radius:10px;overflow:hidden"><tr>
      <td style="padding:24px 28px">
        <table style="width:100%"><tr>
          <td style="width:44px;vertical-align:top">
            <div style="width:36px;height:36px;background:#00a0e3;border-radius:50%;text-align:center;line-height:36px;color:#fff;font-size:15px;font-weight:700">3</div>
          </td>
          <td style="vertical-align:top;padding-left:14px">
            <div style="color:#1a1a1a;font-weight:700;font-size:15px;margin-bottom:6px">QR Code Generator</div>
            <div style="color:#777;font-size:13px;line-height:1.7;margin-bottom:4px">Δημιουργήστε QR codes εύκολα και γρήγορα:</div>
            <table style="width:100%;margin:8px 0 0"><tr><td style="padding:3px 0;color:#555;font-size:13px">
              <span style="color:#00a0e3;margin-right:6px">&#10003;</span> URL, κείμενο, Wi-Fi, vCard &amp; πολλά ακόμα
            </td></tr><tr><td style="padding:3px 0;color:#555;font-size:13px">
              <span style="color:#00a0e3;margin-right:6px">&#10003;</span> Επιλογή χρωμάτων &amp; μεγέθους
            </td></tr><tr><td style="padding:3px 0;color:#555;font-size:13px">
              <span style="color:#00a0e3;margin-right:6px">&#10003;</span> Download σε PNG ή SVG
            </td></tr></table>
            <div style="margin-top:12px;background:#e8f4fd;border-radius:6px;padding:8px 12px;display:inline-block">
              <span style="color:#00a0e3;font-size:12px;font-weight:700">Εντελώς δωρεάν &mdash; χωρίς περιορισμούς</span>
            </div>
          </td>
        </tr></table>
      </td>
    </tr></table>
  </div>

  <!-- Feature 4 -->
  <div style="padding:0 40px 4px">
    <table style="width:100%;background:#fafcfe;border-radius:10px;overflow:hidden"><tr>
      <td style="padding:24px 28px">
        <table style="width:100%"><tr>
          <td style="width:44px;vertical-align:top">
            <div style="width:36px;height:36px;background:#00a0e3;border-radius:50%;text-align:center;line-height:36px;color:#fff;font-size:15px;font-weight:700">4</div>
          </td>
          <td style="vertical-align:top;padding-left:14px">
            <div style="color:#1a1a1a;font-weight:700;font-size:15px;margin-bottom:6px">Εύκολη παραγγελία</div>
            <div style="color:#777;font-size:13px;line-height:1.6">Απλοποιημένη διαδικασία αγοράς σε λίγα βήματα.</div>
          </td>
        </tr></table>
      </td>
    </tr></table>
  </div>

  <!-- Feature 5 -->
  <div style="padding:12px 40px 0">
    <table style="width:100%;background:#fafcfe;border-radius:10px;overflow:hidden"><tr>
      <td style="padding:24px 28px">
        <table style="width:100%"><tr>
          <td style="width:44px;vertical-align:top">
            <div style="width:36px;height:36px;background:#00a0e3;border-radius:50%;text-align:center;line-height:36px;color:#fff;font-size:15px;font-weight:700">5</div>
          </td>
          <td style="vertical-align:top;padding-left:14px">
            <div style="color:#1a1a1a;font-weight:700;font-size:15px;margin-bottom:6px">Αποστολή 24 ωρών</div>
            <div style="color:#777;font-size:13px;line-height:1.6">Ίδια αξιοπιστία &mdash; το προσκλητήριό σας σε μία μέρα, πανελλαδικά.</div>
          </td>
        </tr></table>
      </td>
    </tr></table>
  </div>

  <!-- CTA -->
  <div style="padding:36px 40px 40px;text-align:center">
    <a href="https://www.envelove.gr" style="background:#00a0e3;color:#ffffff;padding:16px 48px;border-radius:10px;text-decoration:none;font-weight:700;font-size:16px;display:inline-block;letter-spacing:0.3px;box-shadow:0 4px 12px rgba(0,160,227,0.3)">Δείτε το νέο envelove.gr</a>
  </div>

  <!-- Closing -->
  <div style="padding:0 40px 32px">
    <div style="border-top:1px solid #eee;padding-top:24px">
      <p style="color:#555;font-size:14px;line-height:1.6;margin:0">Για οποιαδήποτε απορία, είμαστε πάντα δίπλα σας.</p>
      <p style="color:#1a1a1a;font-size:14px;line-height:1.6;margin:14px 0 0;font-weight:700">Η ομάδα του Envelove.gr</p>
      <p style="color:#aaa;font-size:13px;margin:4px 0 0">
        <a href="tel:2106728760" style="color:#00a0e3;text-decoration:none">210 67 28 760</a>&nbsp;&nbsp;&middot;&nbsp;&nbsp;<a href="mailto:info@envelove.gr" style="color:#00a0e3;text-decoration:none">info@envelove.gr</a>
      </p>
    </div>
  </div>

  <!-- Footer -->
  <div style="background:#f7f8f9;padding:20px 40px;text-align:center;border-top:1px solid #eee">
    <p style="color:#bbb;font-size:11px;margin:0;line-height:1.7">
      &copy; 2026 envelove.gr &mdash; Καπετάν Χρονά 17, Νέο Ψυχικό 11525
    </p>
  </div>
</div>`;

export default function NewsletterPage() {
  const [subject, setSubject] = useState("Το envelove.gr ανανεώθηκε — Δείτε τι νέο υπάρχει!");
  const [html, setHtml] = useState(DEFAULT_HTML);
  const [testEmail, setTestEmail] = useState("");
  const [customerCount, setCustomerCount] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [result, setResult] = useState<{ sent?: number; failed?: number; test?: boolean; error?: string } | null>(null);
  const [confirmSend, setConfirmSend] = useState(false);

  useEffect(() => {
    fetch("/api/admin/newsletter")
      .then((r) => r.json())
      .then((data) => setCustomerCount(data.length))
      .catch(() => {});
  }, []);

  async function sendNewsletter(test: boolean) {
    setStatus("sending");
    setResult(null);
    try {
      const res = await fetch("/api/admin/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          html,
          ...(test ? { testEmail } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
      setStatus("done");
      setConfirmSend(false);
    } catch (err) {
      setResult({ error: err instanceof Error ? err.message : "Σφάλμα αποστολής" });
      setStatus("error");
      setConfirmSend(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-700">Newsletter</h1>
          <p className="text-sm text-gray-400 mt-1">
            Αποστολή email σε όλους τους πελάτες
            {customerCount !== null && (
              <span className="ml-2 bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full text-xs font-medium">
                {customerCount} πελάτες
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Θέμα</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              HTML Περιεχόμενο
              <span className="text-gray-400 font-normal ml-2">{"{{name}}"} = όνομα πελάτη</span>
            </label>
            <textarea
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              rows={20}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
            />
          </div>

          {/* Test send */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Δοκιμαστική αποστολή</label>
            <div className="flex gap-2">
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="test@example.com"
                className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <button
                onClick={() => sendNewsletter(true)}
                disabled={!testEmail || status === "sending"}
                className="px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 disabled:opacity-50 transition"
              >
                {status === "sending" ? "..." : "Δοκιμή"}
              </button>
            </div>
          </div>

          {/* Send to all */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            {!confirmSend ? (
              <button
                onClick={() => setConfirmSend(true)}
                disabled={status === "sending"}
                className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
              >
                Αποστολή σε όλους τους πελάτες ({customerCount ?? "..."})
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-red-600 font-medium text-center">
                  Σίγουρα θέλετε να στείλετε σε {customerCount} πελάτες;
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setConfirmSend(false)}
                    className="flex-1 py-2.5 border border-gray-300 text-gray-600 font-medium rounded-lg hover:bg-gray-50 transition"
                  >
                    Ακύρωση
                  </button>
                  <button
                    onClick={() => sendNewsletter(false)}
                    disabled={status === "sending"}
                    className="flex-1 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 disabled:opacity-50 transition"
                  >
                    {status === "sending" ? "Αποστολή..." : "Ναι, στείλε!"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Result */}
          {result && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                result.error
                  ? "bg-red-50 border-red-200 text-red-700"
                  : "bg-green-50 border-green-200 text-green-700"
              }`}
            >
              {result.error ? (
                <p>{result.error}</p>
              ) : (
                <div>
                  <p className="font-medium">
                    {result.test ? "Δοκιμαστικό email στάλθηκε!" : `Στάλθηκαν ${result.sent} emails!`}
                  </p>
                  {!!result.failed && (
                    <p className="mt-1">Αποτυχία: {result.failed}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Preview */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Προεπισκόπηση</label>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden sticky top-4">
            <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 text-sm">
              <div className="flex gap-2">
                <span className="text-gray-400">Subject:</span>
                <span className="text-gray-700 font-medium">{subject}</span>
              </div>
            </div>
            <iframe
              srcDoc={`<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:20px;background:#f0f0f0">${html.replace(/\{\{name\}\}/g, "Γιάννη")}</body></html>`}
              className="w-full border-0"
              style={{ minHeight: 600 }}
              title="Newsletter preview"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
