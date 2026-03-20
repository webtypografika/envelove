/**
 * Viva Wallet Smart Checkout Integration
 *
 * Required env vars:
 *   VIVA_CLIENT_ID     - OAuth2 client ID
 *   VIVA_CLIENT_SECRET - OAuth2 client secret
 *   VIVA_MERCHANT_ID   - Merchant ID
 *   VIVA_API_KEY       - API key
 *   VIVA_SOURCE_CODE   - Payment source code
 *   VIVA_ENV           - "demo" or "production"
 *   NEXT_PUBLIC_URL    - Site URL (e.g. https://www.envelove.gr)
 */

const isDemo = process.env.VIVA_ENV !== "production";
const BASE_URL = isDemo
  ? "https://demo-accounts.vivapayments.com"
  : "https://accounts.vivapayments.com";
const API_URL = isDemo
  ? "https://demo-api.vivapayments.com"
  : "https://api.vivapayments.com";
const CHECKOUT_URL = isDemo
  ? "https://demo.vivapayments.com/web/checkout"
  : "https://www.vivapayments.com/web/checkout";

async function getAccessToken(): Promise<string> {
  const clientId = process.env.VIVA_CLIENT_ID;
  const clientSecret = process.env.VIVA_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(`Viva auth: missing credentials (clientId=${!!clientId}, clientSecret=${!!clientSecret})`);
  }

  const res = await fetch(`${BASE_URL}/connect/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Viva auth failed (${res.status}): ${errBody}`);
  }
  const data = await res.json();
  return data.access_token;
}

export async function createVivaPayment(
  orderNumber: string,
  amountInEuros: number,
  customerEmail: string,
  customerName: string,
): Promise<string> {
  const token = await getAccessToken();
  const amountInCents = Math.round(amountInEuros * 100);

  const res = await fetch(`${API_URL}/checkout/v2/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountInCents,
      customerTrns: `Παραγγελία ${orderNumber}`,
      customer: {
        email: customerEmail,
        fullName: customerName,
      },
      sourceCode: process.env.VIVA_SOURCE_CODE,
      merchantTrns: orderNumber,
      tags: [orderNumber],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Viva order creation failed (${res.status}): ${err} | sourceCode=${process.env.VIVA_SOURCE_CODE} amount=${amountInCents}`);
  }

  const data = await res.json();
  return `${CHECKOUT_URL}?ref=${data.orderCode}`;
}

export async function verifyVivaPayment(transactionId: string): Promise<{
  success: boolean;
  orderNumber?: string;
  amount?: number;
}> {
  const token = await getAccessToken();

  const res = await fetch(`${API_URL}/checkout/v2/transactions/${transactionId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) return { success: false };

  const data = await res.json();
  return {
    success: data.statusId === "F",
    orderNumber: data.merchantTrns,
    amount: data.amount / 100,
  };
}
