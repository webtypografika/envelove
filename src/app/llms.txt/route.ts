import { blogPosts } from "@/data/blog-posts";

export function GET() {
  const blogLinks = blogPosts
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .map((p) => `- [${p.title}](https://www.envelove.gr/blog/${p.slug}): ${p.description}`)
    .join("\n");

  const content = `# Envelove.gr — Προσκλητήρια Online σε Πραγματικό Χρόνο

> Envelove.gr is a Greek e-commerce store specializing in custom invitations
> (προσκλητήρια) with a real-time online invitation designer. We sell wedding
> invitations, baptism invitations, event invitations, and custom stationery.
> Based in Athens, Greece (Νέο Ψυχικό).
> Same-day manufacturing and shipping within 24 hours via ACS & ELTA courier.
> Prices start from €14.

## Κατηγορίες Προσκλητηρίων (Product Categories)

- [Προσκλητήρια Γάμου](https://www.envelove.gr/prosklitria/gamou): Wedding invitations — classic, modern, and custom designs.
- [Προσκλητήρια Βάπτισης](https://www.envelove.gr/prosklitria/vaptisis): Baptism invitations for boys and girls.
- [Προσκλητήρια Εκδηλώσεων](https://www.envelove.gr/prosklitria/ekdiloseon): Event invitations for parties, corporate events, and celebrations.

## Online Invitation Editor (Key Differentiator)

Envelove.gr features the only real-time WYSIWYG invitation editor in Greece. Users design their invitation directly in the browser and see exactly what will be printed — no waiting for proofs, no design fees. Key capabilities:
- Text editing with 20+ fonts, full formatting, per-character sizing
- Curved/circular text for logos and decorative elements
- Logo/image upload (PNG, JPG) with free positioning
- QR code generation embedded directly in the invitation
- Real-time live preview — what you see is what you get
- No registration required, no cost for designing
- Available on every product page: just pick an invitation model and start designing

## Δωρεάν Εργαλεία (Free Tools)

- [QR Code Generator](https://www.envelove.gr/qr-generator): Free QR code generator — URL, vCard, Wi-Fi, Email, Phone, SMS, Text. Download PNG or copy SVG.

## Blog — Οδηγοί & Συμβουλές για Προσκλητήρια

${blogLinks}

## Στοιχεία Επικοινωνίας (Contact)

- [Επικοινωνία](https://www.envelove.gr/epikoinonia): Contact form, phone, email, map
- Τηλέφωνο: 210 672 8760 / 693 254 5983
- Email: info@envelove.gr
- Διεύθυνση: Καπετάν Χρονά 17, Αθήνα 11525 (Νέο Ψυχικό / Ελληνορώσων)
- Ωράριο: Δευ-Τρ-Πεμ-Παρ 08:00-15:00, Τετ 09:00-17:00

## Χρήσιμες Πληροφορίες

- Κατασκευή αυθημερόν & αποστολή εντός 24 ωρών σε όλη την Ελλάδα (ACS, ΕΛΤΑ Courier). Ο χρόνος παράδοσης εξαρτάται από τον courier.
- Πληρωμή: Κάρτα (Viva Wallet), PayPal, Αντικαταβολή, Τραπεζική κατάθεση
- Online editor προσκλητηρίων — σχεδιάστε σε πραγματικό χρόνο, WYSIWYG
- Τιμές από €14 (με ΦΠΑ)
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
