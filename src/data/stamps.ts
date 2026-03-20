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

  // ─── Αρραβώνα ─────────────────────────────────────────
  {
    id: "arravona-elegant-01",
    slug: "engagement-elegance",
    name: "Engagement Elegance",
    description:
      "Κομψό προσκλητήριο αρραβώνα με χρυσές λεπτομέρειες και κλασική τυπογραφία. Foil stamping σε χρυσό.",
    category: "arravona",
    price: 2.5,
    minQuantity: 30,
    image: "/images/invitations/arravona-elegant-01.jpg",
    size: "A6",
    paperTypes: ["cotton", "smooth"],
    includesEnvelope: true,
  },
  {
    id: "arravona-modern-01",
    slug: "engagement-modern",
    name: "Engagement Modern",
    description:
      "Μοντέρνο προσκλητήριο αρραβώνα με clean design και bold τυπογραφία. Για ζευγάρια με σύγχρονο γούστο.",
    category: "arravona",
    price: 2.3,
    minQuantity: 30,
    image: "/images/invitations/arravona-modern-01.jpg",
    size: "A6",
    paperTypes: ["smooth", "cotton"],
    includesEnvelope: true,
  },
];

// Backward compatibility: alias
export const stampModels = invitationModels;

// ─── Category mappings ──────────────────────────────────

export const categorySlug: Record<InvitationCategory, string> = {
  gamou: "gamou",
  vaptisis: "vaptisis",
  arravona: "arravona",
};

export const slugToCategory: Record<string, InvitationCategory> = Object.fromEntries(
  Object.entries(categorySlug).map(([k, v]) => [v, k as InvitationCategory])
) as Record<string, InvitationCategory>;

export const categoryMetaTitles: Record<string, string> = {
  gamou: "Προσκλητήρια Γάμου — Μοναδικά Σχέδια | Envelove.gr",
  vaptisis: "Προσκλητήρια Βάπτισης — Αγόρι & Κορίτσι | Envelove.gr",
  arravona: "Προσκλητήρια Αρραβώνα — Κομψά & Μοντέρνα | Envelove.gr",
};

export const categoryMetaDescriptions: Record<string, string> = {
  gamou:
    "Βρείτε μοναδικά προσκλητήρια γάμου — κλασικά, μοντέρνα, boho, floral. Premium εκτύπωση σε cotton και laid χαρτιά. Αποστολή πανελλαδικά.",
  vaptisis:
    "Προσκλητήρια βάπτισης για αγόρι και κορίτσι. Χαρούμενα σχέδια σε παστέλ αποχρώσεις. Ποιοτική εκτύπωση με ασορτί φάκελο.",
  arravona:
    "Κομψά προσκλητήρια αρραβώνα με χρυσές λεπτομέρειες και μοντέρνα σχέδια. Premium χαρτιά, foil stamping, αποστολή πανελλαδικά.",
};

export const categoryLabels: Record<string, string> = {
  gamou: "Προσκλητήρια Γάμου",
  vaptisis: "Προσκλητήρια Βάπτισης",
  arravona: "Προσκλητήρια Αρραβώνα",
};

export const categoryDescriptions: Record<string, string> = {
  gamou:
    "Ανακαλύψτε τη συλλογή μας με προσκλητήρια γάμου — κλασικά, μοντέρνα, minimal, boho και floral σχέδια. Κάθε προσκλητήριο εκτυπώνεται σε premium χαρτιά (cotton, laid, smooth) και συνοδεύεται από ασορτί φάκελο.",
  vaptisis:
    "Χαρούμενα προσκλητήρια βάπτισης για αγόρι και κορίτσι. Παστέλ αποχρώσεις, παιδικά μοτίβα και τρυφερά σχέδια. Εκτύπωση σε ποιοτικό χαρτί με ασορτί φάκελο.",
  arravona:
    "Κομψά προσκλητήρια αρραβώνα με refined αισθητική. Χρυσές λεπτομέρειες, foil stamping και μοντέρνα τυπογραφία σε premium χαρτιά.",
};
