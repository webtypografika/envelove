export interface DesignTemplate {
  id: string;
  name: string;
  category: string;
  /** URL to the template image (SVG or PNG) in /public/images/templates/ */
  src: string;
  /** Thumbnail URL (same as src if not provided) */
  thumb?: string;
}

export interface TemplateCategory {
  id: string;
  label: string;
}

export const templateCategories: TemplateCategory[] = [
  { id: "all", label: "Όλα" },
  { id: "medical", label: "Ιατρικά" },
  { id: "legal", label: "Νομικά" },
  { id: "business", label: "Επιχειρήσεις" },
  { id: "icons", label: "Εικονίδια" },
  { id: "borders", label: "Πλαίσια" },
  { id: "logos", label: "Λογότυπα" },
];

// Placeholder templates — replace with actual files in /public/images/templates/
// These will be loaded from backend/CMS in production
export const designTemplates: DesignTemplate[] = [
  // Medical
  {
    id: "med-caduceus",
    name: "Κηρύκειο",
    category: "medical",
    src: "/images/templates/medical/caduceus.svg",
  },
  {
    id: "med-cross",
    name: "Σταυρός",
    category: "medical",
    src: "/images/templates/medical/cross.svg",
  },
  {
    id: "med-stethoscope",
    name: "Στηθοσκόπιο",
    category: "medical",
    src: "/images/templates/medical/stethoscope.svg",
  },
  // Legal
  {
    id: "legal-scales",
    name: "Ζυγαριά",
    category: "legal",
    src: "/images/templates/legal/scales.svg",
  },
  {
    id: "legal-gavel",
    name: "Σφυρί",
    category: "legal",
    src: "/images/templates/legal/gavel.svg",
  },
  // Business
  {
    id: "biz-handshake",
    name: "Χειραψία",
    category: "business",
    src: "/images/templates/business/handshake.svg",
  },
  {
    id: "biz-building",
    name: "Κτίριο",
    category: "business",
    src: "/images/templates/business/building.svg",
  },
  // Icons
  {
    id: "icon-phone",
    name: "Τηλέφωνο",
    category: "icons",
    src: "/images/templates/icons/phone.svg",
  },
  {
    id: "icon-email",
    name: "Email",
    category: "icons",
    src: "/images/templates/icons/email.svg",
  },
  {
    id: "icon-globe",
    name: "Ιστοσελίδα",
    category: "icons",
    src: "/images/templates/icons/globe.svg",
  },
  {
    id: "icon-pin",
    name: "Τοποθεσία",
    category: "icons",
    src: "/images/templates/icons/pin.svg",
  },
  {
    id: "icon-circle",
    name: "Κύκλος",
    category: "icons",
    src: "/images/templates/icons/circle.svg",
  },
  // Borders
  {
    id: "border-simple",
    name: "Απλό πλαίσιο",
    category: "borders",
    src: "/images/templates/borders/simple.svg",
  },
  {
    id: "border-ornate",
    name: "Διακοσμητικό",
    category: "borders",
    src: "/images/templates/borders/ornate.svg",
  },
  // Logos
  {
    id: "logo-star",
    name: "Αστέρι",
    category: "logos",
    src: "/images/templates/logos/star.svg",
  },
  {
    id: "logo-shield",
    name: "Ασπίδα",
    category: "logos",
    src: "/images/templates/logos/shield.svg",
  },
];
