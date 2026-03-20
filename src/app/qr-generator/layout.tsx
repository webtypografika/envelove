import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QR Code Generator Δωρεάν — Δημιουργία QR Code Online | stamp.gr",
  description:
    "Δωρεάν online QR Code Generator. Δημιουργήστε QR codes για URL, vCard, Wi-Fi, Email, Τηλέφωνο, SMS και κείμενο. Κατεβάστε σε PNG ή αντιγράψτε ως SVG.",
  keywords: [
    "qr code generator δωρεάν",
    "δημιουργία qr code",
    "qr code online",
    "qr code maker",
    "δωρεάν qr code",
    "qr code ελληνικά",
    "vcard qr code",
    "wifi qr code",
  ],
  openGraph: {
    title: "QR Code Generator Δωρεάν — Δημιουργία QR Code Online",
    description:
      "Δωρεάν online QR Code Generator. Δημιουργήστε QR codes για URL, vCard, Wi-Fi, Email, Τηλέφωνο, SMS και κείμενο.",
    url: "https://www.stamp.gr/qr-generator",
    type: "website",
  },
};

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

export default function QrGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}

      {/* SoftwareApplication structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "QR Code Generator — stamp.gr",
            description:
              "Δωρεάν online QR Code Generator. Δημιουργήστε QR codes για URL, vCard, Wi-Fi, Email, Τηλέφωνο, SMS και κείμενο.",
            url: "https://www.stamp.gr/qr-generator",
            applicationCategory: "UtilityApplication",
            operatingSystem: "Web",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "EUR",
            },
          }),
        }}
      />

      {/* FAQPage structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqItems.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.answer,
              },
            })),
          }),
        }}
      />
    </>
  );
}
