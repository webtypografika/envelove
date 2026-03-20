import { blogPosts } from "@/data/blog-posts";

export function GET() {
  const blogLinks = blogPosts
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .map((p) => `- [${p.title}](https://www.stamp.gr/blog/${p.slug}): ${p.description}`)
    .join("\n");

  const content = `# Stamp.gr — Σφραγίδες Online σε Πραγματικό Χρόνο

> Stamp.gr is a Greek e-commerce store specializing in custom rubber stamps
> (σφραγίδες) with a real-time online stamp designer. We sell Trodat and
> Goldring automatic stamps, pocket stamps, round stamps, square stamps,
> pen stamps, and engraved plaques. Based in Athens, Greece (Νέο Ψυχικό).
> Same-day manufacturing and shipping within 24 hours via ACS & ELTA courier.
> Prices start from €14. Authorized Trodat dealer in Greece.

## Κατηγορίες Σφραγίδων (Product Categories)

- [Αυτόματες Σφραγίδες](https://www.stamp.gr/sfragides/aftomates): Self-inking automatic stamps Trodat Printy — 3 to 8 lines, from €14. Most popular for businesses.
- [Στρογγυλές Σφραγίδες](https://www.stamp.gr/sfragides/stroggyles): Round stamps for logos and official seals — diameter 25mm to 50mm.
- [Σφραγίδες Τσέπης](https://www.stamp.gr/sfragides/tsepis): Portable pocket stamps — ideal for doctors, lawyers, engineers on the go.
- [Τετράγωνες Σφραγίδες](https://www.stamp.gr/sfragides/tetragones): Square stamps for QR codes, logos, and compact designs.
- [Σφραγίδες Στυλό](https://www.stamp.gr/sfragides/stylo): Pen + stamp combo — Goldring Smart series.
- [Επιγραφές / Πινακίδες](https://www.stamp.gr/sfragides/epigrafes): Engraved metal and wood plaques for offices and businesses.

## Online Stamp Editor (Key Differentiator)

Stamp.gr features the only real-time WYSIWYG stamp editor in Greece. Users design their stamp directly in the browser and see exactly what will be printed — no waiting for proofs, no design fees. Key capabilities:
- Text editing with 20+ fonts, full formatting, per-character sizing
- Curved/circular text for round stamps and logos
- Logo/image upload (PNG, JPG) with free positioning
- QR code generation embedded directly in the stamp
- Real-time live preview — what you see is what you get
- No registration required, no cost for designing
- Available on every product page: just pick a stamp model and start designing

## Δωρεάν Εργαλεία (Free Tools)

- [QR Code Generator](https://www.stamp.gr/qr-generator): Free QR code generator — URL, vCard, Wi-Fi, Email, Phone, SMS, Text. Download PNG or copy SVG.

## Blog — Οδηγοί & Συμβουλές

${blogLinks}

## Στοιχεία Επικοινωνίας (Contact)

- [Επικοινωνία](https://www.stamp.gr/epikoinonia): Contact form, phone, email, map
- Τηλέφωνο: 210 672 8760 / 693 254 5983
- Email: orders@stamp.gr
- Διεύθυνση: Καπετάν Χρονά 17, Αθήνα 11525 (Νέο Ψυχικό / Ελληνορώσων)
- Ωράριο: Δευ-Τρ-Πεμ-Παρ 08:00-15:00, Τετ 09:00-17:00

## Χρήσιμες Πληροφορίες

- Κατασκευή αυθημερόν & αποστολή εντός 24 ωρών σε όλη την Ελλάδα (ACS, ΕΛΤΑ Courier). Ο χρόνος παράδοσης εξαρτάται από τον courier.
- Πληρωμή: Κάρτα (Viva Wallet), PayPal, Αντικαταβολή, Τραπεζική κατάθεση
- Εξουσιοδοτημένος dealer Trodat στην Ελλάδα
- Online editor σφραγίδων — σχεδιάστε σε πραγματικό χρόνο, WYSIWYG
- Τιμές από €14 (με ΦΠΑ)
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
