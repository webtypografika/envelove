import type { InvitationModel, InvitationCategory } from "@/types/stamp";

export const invitationModels: InvitationModel[] = [
  // ─── Γάμου ────────────────────────────────────────────
  {
    id: "gamou-classic-01",
    slug: "classic-elegance",
    name: "Classic Elegance",
    description:
      "Κλασικό προσκλητήριο γάμου με κομψή τυπογραφία και minimal σχεδιασμό. Εκτύπωση σε premium χαρτί cotton 300gsm με ασορτί φάκελο.",
    category: "gamou",
    price: 2.5,
    minQuantity: 50,
    image: "/images/invitations/gamou-classic-01.jpg",
    size: "A5",
    paperTypes: ["cotton", "smooth", "laid"],
    includesEnvelope: true,
  },
  {
    id: "gamou-modern-01",
    slug: "modern-minimal",
    name: "Modern Minimal",
    description:
      "Μοντέρνο minimal προσκλητήριο γάμου με καθαρές γραμμές και σύγχρονη αισθητική. Ιδανικό για ζευγάρια που προτιμούν τη λιτότητα.",
    category: "gamou",
    price: 2.8,
    minQuantity: 50,
    image: "/images/invitations/gamou-modern-01.jpg",
    size: "A5",
    paperTypes: ["smooth", "cotton"],
    includesEnvelope: true,
  },
  {
    id: "gamou-floral-01",
    slug: "floral-romance",
    name: "Floral Romance",
    description:
      "Ρομαντικό προσκλητήριο γάμου με floral μοτίβα σε παστέλ αποχρώσεις. Watercolor λουλούδια σε premium χαρτί.",
    category: "gamou",
    price: 3.0,
    minQuantity: 50,
    image: "/images/invitations/gamou-floral-01.jpg",
    size: "A5",
    paperTypes: ["cotton", "smooth"],
    includesEnvelope: true,
  },
  {
    id: "gamou-boho-01",
    slug: "boho-chic",
    name: "Boho Chic",
    description:
      "Boho προσκλητήριο γάμου με earthy tones και botanical στοιχεία. Εκτύπωση σε kraft χαρτί ή cotton για ρουστίκ αισθητική.",
    category: "gamou",
    price: 2.8,
    minQuantity: 50,
    image: "/images/invitations/gamou-boho-01.jpg",
    size: "A5",
    paperTypes: ["kraft", "cotton"],
    includesEnvelope: true,
  },

  // ─── Βάπτισης ─────────────────────────────────────────
  {
    id: "vaptisi-boy-01",
    slug: "little-prince",
    name: "Little Prince",
    description:
      "Χαριτωμένο προσκλητήριο βάπτισης για αγόρι με γαλάζιες αποχρώσεις και παιδικά σχέδια. Εκτύπωση σε smooth χαρτί 300gsm.",
    category: "vaptisis",
    price: 2.2,
    minQuantity: 30,
    image: "/images/invitations/vaptisi-boy-01.jpg",
    size: "A6",
    paperTypes: ["smooth", "cotton"],
    includesEnvelope: true,
  },
  {
    id: "vaptisi-girl-01",
    slug: "little-princess",
    name: "Little Princess",
    description:
      "Τρυφερό προσκλητήριο βάπτισης για κορίτσι σε ροζ αποχρώσεις με floral στοιχεία. Ασορτί φάκελος.",
    category: "vaptisis",
    price: 2.2,
    minQuantity: 30,
    image: "/images/invitations/vaptisi-girl-01.jpg",
    size: "A6",
    paperTypes: ["smooth", "cotton"],
    includesEnvelope: true,
  },
  {
    id: "vaptisi-neutral-01",
    slug: "little-star",
    name: "Little Star",
    description:
      "Ουδέτερο προσκλητήριο βάπτισης σε παστέλ αποχρώσεις, κατάλληλο για αγόρι ή κορίτσι. Μοντέρνος σχεδιασμός με αστεράκια.",
    category: "vaptisis",
    price: 2.0,
    minQuantity: 30,
    image: "/images/invitations/vaptisi-neutral-01.jpg",
    size: "A6",
    paperTypes: ["smooth", "laid"],
    includesEnvelope: true,
  },

  // ─── Παιδικό Πάρτυ ──────────────────────────────────
  {
    id: "paidiko-safari-01",
    slug: "safari-adventure",
    name: "Safari Adventure",
    description:
      "Διασκεδαστικό προσκλητήριο παιδικού πάρτυ με ζωάκια σαφάρι. Χαρούμενα χρώματα και παιχνιδιάρικο design.",
    category: "paidiko",
    price: 1.8,
    minQuantity: 20,
    image: "/images/invitations/paidiko-safari-01.jpg",
    size: "A6",
    paperTypes: ["smooth"],
    includesEnvelope: true,
  },
  {
    id: "paidiko-rainbow-01",
    slug: "rainbow-party",
    name: "Rainbow Party",
    description:
      "Πολύχρωμο προσκλητήριο πάρτυ με ουράνιο τόξο και μπαλόνια. Ιδανικό για γενέθλια και γιορτές.",
    category: "paidiko",
    price: 1.8,
    minQuantity: 20,
    image: "/images/invitations/paidiko-rainbow-01.jpg",
    size: "A6",
    paperTypes: ["smooth"],
    includesEnvelope: true,
  },

  // ─── Εταιρική Πρόσκληση ─────────────────────────────
  {
    id: "etairiki-corporate-01",
    slug: "corporate-elegance",
    name: "Corporate Elegance",
    description:
      "Επαγγελματική πρόσκληση για εταιρικά events, εγκαίνια, παρουσιάσεις. Κομψός σχεδιασμός σε premium χαρτί.",
    category: "etairiki",
    price: 2.0,
    minQuantity: 50,
    image: "/images/invitations/etairiki-corporate-01.jpg",
    size: "A5",
    paperTypes: ["smooth", "cotton"],
    includesEnvelope: true,
  },
  {
    id: "etairiki-modern-01",
    slug: "corporate-modern",
    name: "Corporate Modern",
    description:
      "Μοντέρνα εταιρική πρόσκληση με minimal design. Ιδανική για conferences, networking events και εκδηλώσεις.",
    category: "etairiki",
    price: 2.0,
    minQuantity: 50,
    image: "/images/invitations/etairiki-modern-01.jpg",
    size: "A5",
    paperTypes: ["smooth", "laid"],
    includesEnvelope: true,
  },
];

// Backward compatibility: alias
export const stampModels = invitationModels;

// ─── Category mappings ──────────────────────────────────

export const categorySlug: Record<InvitationCategory, string> = {
  gamou: "gamou",
  vaptisis: "vaptisis",
  paidiko: "paidiko-party",
  etairiki: "etairiki",
};

export const slugToCategory: Record<string, InvitationCategory> = Object.fromEntries(
  Object.entries(categorySlug).map(([k, v]) => [v, k as InvitationCategory])
) as Record<string, InvitationCategory>;

export const categoryMetaTitles: Record<string, string> = {
  gamou: "Προσκλητήρια Γάμου — Μοναδικά Σχέδια | Envelove.gr",
  vaptisis: "Προσκλητήρια Βάπτισης — Αγόρι & Κορίτσι | Envelove.gr",
  paidiko: "Προσκλήσεις Παιδικού Πάρτυ — Χαρούμενα Σχέδια | Envelove.gr",
  etairiki: "Εταιρικές Προσκλήσεις — Επαγγελματικά Events | Envelove.gr",
};

export const categoryMetaDescriptions: Record<string, string> = {
  gamou:
    "Βρείτε μοναδικά προσκλητήρια γάμου — κλασικά, μοντέρνα, boho, floral. Premium εκτύπωση σε cotton και laid χαρτιά. Αποστολή πανελλαδικά.",
  vaptisis:
    "Προσκλητήρια βάπτισης για αγόρι και κορίτσι. Χαρούμενα σχέδια σε παστέλ αποχρώσεις. Ποιοτική εκτύπωση με ασορτί φάκελο.",
  paidiko:
    "Χαρούμενες προσκλήσεις για παιδικά πάρτυ και γενέθλια. Πολύχρωμα σχέδια που θα ενθουσιάσουν τους μικρούς καλεσμένους.",
  etairiki:
    "Επαγγελματικές προσκλήσεις για εταιρικά events, εγκαίνια, παρουσιάσεις. Κομψός σχεδιασμός σε premium χαρτιά.",
};

export const categoryLabels: Record<string, string> = {
  gamou: "Γάμος",
  vaptisis: "Βάπτιση",
  paidiko: "Παιδικό Πάρτυ",
  etairiki: "Εταιρική Πρόσκληση",
};

export const categoryDescriptions: Record<string, string> = {
  gamou:
    "Ανακαλύψτε τη συλλογή μας με προσκλητήρια γάμου — κλασικά, μοντέρνα, minimal, boho και floral σχέδια. Κάθε προσκλητήριο εκτυπώνεται σε premium χαρτιά και συνοδεύεται από ασορτί φάκελο.",
  vaptisis:
    "Χαρούμενα προσκλητήρια βάπτισης για αγόρι και κορίτσι. Παστέλ αποχρώσεις, παιδικά μοτίβα και τρυφερά σχέδια σε ποιοτικό χαρτί.",
  paidiko:
    "Πολύχρωμες και διασκεδαστικές προσκλήσεις για παιδικά πάρτυ, γενέθλια και γιορτές. Σχέδια που θα λατρέψουν τα παιδιά.",
  etairiki:
    "Επαγγελματικές προσκλήσεις για εταιρικά events, εγκαίνια, παρουσιάσεις και networking. Κομψός σχεδιασμός σε premium χαρτιά.",
};
