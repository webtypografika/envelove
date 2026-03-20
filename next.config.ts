import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable static image imports
  images: {
    formats: ["image/avif", "image/webp"],
  },

  async redirects() {
    return [
      // === TOP PRIORITY — Pages with most clicks ===

      // #1: Στοιχεία σφραγίδας ελευθέρων επαγγελματιών (392 clicks, position 3.82)
      {
        source: "/%CF%83%CF%84%CE%BF%CE%B9%CF%87%CE%B5%CE%AF%CE%B1-%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1%CF%82-%CE%B5%CE%BB%CE%B5%CF%85%CE%B8%CE%B5%CF%81%CF%89%CE%BD-%CE%B5%CF%80%CE%B1%CE%B3%CE%B3%CE%B5",
        destination: "/blog/keimeno-sfragidas-eleutheron-epaggelmation",
        permanent: true,
      },

      // #2: Ιατρικές σφραγίδες (30 clicks)
      {
        source: "/%CE%B9%CE%B1%CF%84%CF%81%CE%B9%CE%BA%CE%AD%CF%82-%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82",
        destination: "/blog/iatrikes-sfragides",
        permanent: true,
      },

      // #3: Επικοινωνία (29 clicks)
      {
        source: "/%CE%B5%CF%80%CE%B9%CE%BA%CE%BF%CE%B9%CE%BD%CF%89%CE%BD%CE%AF%CE%B1",
        destination: "/epikoinonia",
        permanent: true,
      },

      // #4: Σφραγίδες για σακούλες craft (22 clicks)
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-%CE%B3%CE%B9%CE%B1-%CF%83%CE%B1%CE%BA%CE%BF%CF%8D%CE%BB%CE%B5%CF%82-craft",
        destination: "/blog/sfragides-gia-fakelous",
        permanent: true,
      },

      // #5: QR Code Generator (10 clicks)
      {
        source: "/free-qr-code-generator",
        destination: "/qr-generator",
        permanent: true,
      },

      // === OLD ENGLISH SLUGS → NEW GREEK SLUGS ===

      {
        source: "/sfragides/classic",
        destination: "/sfragides/aftomates",
        permanent: true,
      },
      {
        source: "/sfragides/classic/:path*",
        destination: "/sfragides/aftomates/:path*",
        permanent: true,
      },
      {
        source: "/sfragides/round",
        destination: "/sfragides/stroggyles",
        permanent: true,
      },
      {
        source: "/sfragides/round/:path*",
        destination: "/sfragides/stroggyles/:path*",
        permanent: true,
      },
      {
        source: "/sfragides/pocket",
        destination: "/sfragides/tsepis",
        permanent: true,
      },
      {
        source: "/sfragides/pocket/:path*",
        destination: "/sfragides/tsepis/:path*",
        permanent: true,
      },
      {
        source: "/sfragides/square",
        destination: "/sfragides/tetragones",
        permanent: true,
      },
      {
        source: "/sfragides/square/:path*",
        destination: "/sfragides/tetragones/:path*",
        permanent: true,
      },
      {
        source: "/sfragides/pen",
        destination: "/sfragides/stylo",
        permanent: true,
      },
      {
        source: "/sfragides/pen/:path*",
        destination: "/sfragides/stylo/:path*",
        permanent: true,
      },
      {
        source: "/sfragides/signs",
        destination: "/sfragides/epigrafes",
        permanent: true,
      },
      {
        source: "/sfragides/signs/:path*",
        destination: "/sfragides/epigrafes/:path*",
        permanent: true,
      },

      // === CATEGORY PAGES (old WordPress) ===

      {
        source: "/product-category/round",
        destination: "/sfragides/stroggyles",
        permanent: true,
      },
      {
        source: "/product-category/signs",
        destination: "/sfragides/epigrafes",
        permanent: true,
      },
      {
        source: "/product-category/classic",
        destination: "/sfragides/aftomates",
        permanent: true,
      },
      {
        source: "/product-category/goldring",
        destination: "/sfragides/stylo",
        permanent: true,
      },
      {
        source: "/product-category/goldring/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-%CF%83%CF%84%CF%85%CE%BB%CF%8C-smart-pen",
        destination: "/sfragides/stylo",
        permanent: true,
      },
      {
        source: "/product-category/%CF%84%CE%B5%CF%84%CF%81%CE%AC%CE%B3%CF%89%CE%BD%CE%B5%CF%82",
        destination: "/sfragides/tetragones",
        permanent: true,
      },
      {
        source: "/product-category/pocket",
        destination: "/sfragides/tsepis",
        permanent: true,
      },
      {
        source: "/%CF%84%CE%B1%CE%BC%CF%80%CE%AD%CE%BB%CE%B5%CF%82",
        destination: "/sfragides/epigrafes",
        permanent: true,
      },
      {
        source: "/%CE%B1%CF%85%CF%84%CF%8C%CE%BC%CE%B1%CF%84%CE%B5%CF%82-%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82",
        destination: "/sfragides/aftomates",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82",
        destination: "/sfragides",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%B9%CE%B4%CE%B5%CF%82-online",
        destination: "/sfragides",
        permanent: true,
      },

      // === INDIVIDUAL PRODUCTS (Classic) ===

      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/classic/printy-4914",
        destination: "/sfragides/aftomates/printy-4914",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/classic/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-printy-4926",
        destination: "/sfragides/aftomates/printy-4926",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/classic/printy-4910",
        destination: "/sfragides/aftomates/printy-4910",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/classic/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-printy-4911",
        destination: "/sfragides/aftomates/printy-4911",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/classic/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-trodat-4912-5-seirones",
        destination: "/sfragides/aftomates/printy-4912",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/classic/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-trodat-4913",
        destination: "/sfragides/aftomates/printy-4913",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/classic/printy-4915",
        destination: "/sfragides/aftomates/printy-4915",
        permanent: true,
      },

      // === INDIVIDUAL PRODUCTS (Round) ===

      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/round/printy-4642-%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-%CF%83%CF%84%CF%81%CE%BF%CE%B3%CE%B3%CF%85%CE%BB%CE%AE",
        destination: "/sfragides/stroggyles/printy-4642",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/round/printy-46050-%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-%CF%83%CF%84%CF%81%CE%BF%CE%B3%CE%B3%CF%85%CE%BB%CE%AE",
        destination: "/sfragides/stroggyles/printy-46050",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/round/printy-4630-%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-%CF%83%CF%84%CF%81%CE%BF%CE%B3%CE%B3%CF%85%CE%BB%CE%AE",
        destination: "/sfragides/stroggyles/printy-4630",
        permanent: true,
      },

      // === INDIVIDUAL PRODUCTS (Pocket) ===

      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/pocket/pocket-9512",
        destination: "/sfragides/tsepis/pocket-9512",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/pocket/mobile-9411-%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-%CF%84%CF%83%CE%AD%CF%80%CE%B7%CF%82",
        destination: "/sfragides/tsepis/mobile-9411",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/pocket/mobile-9413-%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-%CF%84%CF%83%CE%AD%CF%80%CE%B7%CF%82",
        destination: "/sfragides/tsepis/mobile-9413",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/pocket/pocket-9511",
        destination: "/sfragides/tsepis/pocket-9511",
        permanent: true,
      },

      // === INDIVIDUAL PRODUCTS (Square) ===

      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/%CF%84%CE%B5%CF%84%CF%81%CE%AC%CE%B3%CF%89%CE%BD%CE%B5%CF%82/printy-4922",
        destination: "/sfragides/tetragones/printy-4922",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/%CF%84%CE%B5%CF%84%CF%81%CE%AC%CE%B3%CF%89%CE%BD%CE%B5%CF%82/printy-4921-%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-%CF%84%CE%B5%CF%84%CF%81%CE%AC%CE%B3%CF%89%CE%BD%CE%B7",
        destination: "/sfragides/tetragones/printy-4921",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/%CF%84%CE%B5%CF%84%CF%81%CE%AC%CE%B3%CF%89%CE%BD%CE%B5%CF%82/printy-4924-%CE%B1%CE%BD%CF%84%CE%B9%CE%B3%CF%81%CE%B1%CF%86%CE%AE",
        destination: "/sfragides/tetragones/printy-4924",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/%CF%84%CE%B5%CF%84%CF%81%CE%AC%CE%B3%CF%89%CE%BD%CE%B5%CF%82/printy-4923",
        destination: "/sfragides/tetragones/printy-4923",
        permanent: true,
      },

      // === INDIVIDUAL PRODUCTS (Pen / Goldring) ===

      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/goldring/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-%CF%83%CF%84%CF%85%CE%BB%CF%8C-smart-pen/smart-silver",
        destination: "/sfragides/stylo/smart-silver",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/goldring/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B1-%CF%83%CF%84%CF%85%CE%BB%CF%8C-smart-pen/smart-black-mat",
        destination: "/sfragides/stylo/smart-black-mat",
        permanent: true,
      },

      // === INDIVIDUAL PRODUCTS (Signs / Plaques) ===

      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/signs/%CE%B5%CF%80%CE%B9%CE%B3%CF%81%CE%B1%CF%86%CE%AD%CF%82-%CE%BC%CE%B5-laser-%CF%87%CE%AC%CF%81%CE%B1%CE%BE%CE%B7-%CF%83%CE%B5-%CE%B1%CF%83%CE%B9%CE%BC%CE%AE-%CE%AE-%CF%87%CF%81%CF%85%CF%83%CE%AD%CF%82",
        destination: "/sfragides/epigrafes",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/signs/%CF%80%CE%B9%CE%BD%CE%B1%CE%BA%CE%AF%CE%B4%CE%B1-%CE%B3%CF%81%CE%B1%CF%86%CE%B5%CE%AF%CF%89%CE%BD",
        destination: "/sfragides/epigrafes",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/signs/%CF%87%CE%B1%CF%81%CE%B1%CE%B3%CE%BC%CE%AD%CE%BD%CE%B7-%CE%B5%CF%80%CE%B9%CE%B3%CF%81%CE%B1%CF%86%CE%AE-a6",
        destination: "/sfragides/epigrafes/epigrafes-a6",
        permanent: true,
      },
      {
        source: "/plaque/gold",
        destination: "/sfragides/epigrafes",
        permanent: true,
      },
      {
        source: "/plaque/silver",
        destination: "/sfragides/epigrafes",
        permanent: true,
      },
      {
        source: "/wood_plaque/wood-1",
        destination: "/sfragides/epigrafes",
        permanent: true,
      },

      // === LEGAL / INFO PAGES ===

      {
        source: "/%CF%8C%CF%81%CE%BF%CE%B9-%CF%87%CF%81%CE%AE%CF%83%CE%B7%CF%82-%CE%BA%CE%B1%CE%B9-%CE%B1%CF%80%CE%BF%CF%80%CE%BF%CE%AF%CE%B7%CF%83%CE%B7-%CE%B5%CF%85%CE%B8%CF%8D%CE%BD%CE%B7%CF%82",
        destination: "/terms",
        permanent: true,
      },
      {
        source: "/gpdr",
        destination: "/privacy",
        permanent: true,
      },
      {
        source: "/site-map",
        destination: "/",
        permanent: true,
      },

      // === COVID / DISCONTINUED → sfragides ===

      {
        source: "/%CF%80%CF%81%CE%BF%CF%8A%CF%8C%CE%BD%CF%84%CE%B1-covid-19",
        destination: "/sfragides",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/uncategorized/:path*",
        destination: "/sfragides",
        permanent: true,
      },

      // === OLD WooCommerce /product/ URLs → specific products ===

      { source: "/product/printy-4910", destination: "/sfragides/aftomates/printy-4910", permanent: true },
      { source: "/product/printy-4910/", destination: "/sfragides/aftomates/printy-4910", permanent: true },
      { source: "/product/printy-4911", destination: "/sfragides/aftomates/printy-4911", permanent: true },
      { source: "/product/printy-4911/", destination: "/sfragides/aftomates/printy-4911", permanent: true },
      { source: "/product/printy-4912", destination: "/sfragides/aftomates/printy-4912", permanent: true },
      { source: "/product/printy-4912/", destination: "/sfragides/aftomates/printy-4912", permanent: true },
      { source: "/product/printy-4913", destination: "/sfragides/aftomates/printy-4913", permanent: true },
      { source: "/product/printy-4913/", destination: "/sfragides/aftomates/printy-4913", permanent: true },
      { source: "/product/printy-4914", destination: "/sfragides/aftomates/printy-4914", permanent: true },
      { source: "/product/printy-4914/", destination: "/sfragides/aftomates/printy-4914", permanent: true },
      { source: "/product/printy-4915", destination: "/sfragides/aftomates/printy-4915", permanent: true },
      { source: "/product/printy-4915/", destination: "/sfragides/aftomates/printy-4915", permanent: true },
      { source: "/product/pocket-9511", destination: "/sfragides/tsepis/pocket-9511", permanent: true },
      { source: "/product/pocket-9511/", destination: "/sfragides/tsepis/pocket-9511", permanent: true },
      { source: "/product/pocket-9512", destination: "/sfragides/tsepis/pocket-9512", permanent: true },
      { source: "/product/pocket-9512/", destination: "/sfragides/tsepis/pocket-9512", permanent: true },
      { source: "/product/smart-silver", destination: "/sfragides/stylo/smart-silver", permanent: true },
      { source: "/product/smart-silver/", destination: "/sfragides/stylo/smart-silver", permanent: true },
      {
        source: "/product/:path*",
        destination: "/sfragides",
        permanent: true,
      },

      // === OLD Greek misc URLs ===

      {
        source: "/%CF%80%CF%81%CE%BF%CF%8A%CF%8C%CE%BD%CF%84%CE%B1",
        destination: "/sfragides",
        permanent: true,
      },
      {
        source: "/%CF%80%CF%81%CE%BF%CF%8A%CF%8C%CE%BD%CF%84%CE%B1/:path*",
        destination: "/sfragides",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-onlin",
        destination: "/sfragides",
        permanent: true,
      },
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-onlin/:path*",
        destination: "/sfragides",
        permanent: true,
      },

      // === OLD COVID page ===

      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/covid-19/:path*",
        destination: "/sfragides",
        permanent: true,
      },

      // === OLD /el/ and /en/ locales ===

      {
        source: "/el",
        destination: "/",
        permanent: true,
      },
      {
        source: "/el/:path*",
        destination: "/:path*",
        permanent: true,
      },
      {
        source: "/en",
        destination: "/",
        permanent: true,
      },
      {
        source: "/en/:path*",
        destination: "/:path*",
        permanent: true,
      },

      // === CATCH-ALL for old WooCommerce structure ===
      {
        source: "/%CF%83%CF%86%CF%81%CE%B1%CE%B3%CE%AF%CE%B4%CE%B5%CF%82-online-2/:path*",
        destination: "/sfragides",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
