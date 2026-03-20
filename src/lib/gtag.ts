export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";
export const GADS_ID = process.env.NEXT_PUBLIC_GADS_ID || "";

// Send a custom event to Google Analytics
export function gtagEvent(action: string, params?: Record<string, string | number | boolean>) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", action, params);
  }
}

// Fire Google Ads purchase conversion
export function gtagPurchaseConversion(transactionId: string, value: number) {
  if (!GADS_ID) return;
  gtagEvent("conversion", {
    send_to: `${GADS_ID}/vCgICKOc7-gBEPTT8e4D`,
    value,
    currency: "EUR",
    transaction_id: transactionId,
  });
}
