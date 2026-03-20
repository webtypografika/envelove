/**
 * PayPal Checkout Integration
 *
 * Reads credentials from admin settings (DB) with env var fallback.
 */

import { getSetting } from "@/lib/settings";

async function getPayPalConfig() {
  const clientId = (await getSetting("int_PAYPAL_CLIENT_ID")) || process.env.PAYPAL_CLIENT_ID || "";
  const clientSecret = (await getSetting("int_PAYPAL_CLIENT_SECRET")) || process.env.PAYPAL_CLIENT_SECRET || "";
  const env = (await getSetting("int_PAYPAL_ENV")) || process.env.PAYPAL_ENV || "sandbox";
  const isSandbox = env !== "production";
  const baseUrl = isSandbox
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";
  return { clientId, clientSecret, baseUrl };
}

async function getAccessToken(): Promise<string> {
  const { clientId, clientSecret, baseUrl } = await getPayPalConfig();

  if (!clientId || !clientSecret) {
    throw new Error("PayPal credentials not configured");
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const res = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`PayPal auth failed (${res.status}): ${errBody}`);
  }
  const data = await res.json();
  return data.access_token;
}

export async function createPayPalOrder(
  orderNumber: string,
  amountInEuros: number,
): Promise<{ id: string; approvalUrl: string }> {
  const { baseUrl } = await getPayPalConfig();
  const token = await getAccessToken();

  const res = await fetch(`${baseUrl}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: orderNumber,
          description: `Παραγγελία ${orderNumber} - envelove.gr`,
          amount: {
            currency_code: "EUR",
            value: amountInEuros.toFixed(2),
          },
        },
      ],
      application_context: {
        brand_name: "envelove.gr",
        locale: "el-GR",
        return_url: `${process.env.NEXT_PUBLIC_URL}/api/payments/paypal/return`,
        cancel_url: `${process.env.NEXT_PUBLIC_URL}/checkout?cancelled=true`,
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`PayPal order creation failed: ${err}`);
  }

  const data = await res.json();
  const approvalUrl = data.links.find(
    (l: { rel: string }) => l.rel === "approve"
  )?.href;

  return { id: data.id, approvalUrl };
}

export async function capturePayPalOrder(paypalOrderId: string): Promise<{
  success: boolean;
  transactionId?: string;
}> {
  const { baseUrl } = await getPayPalConfig();
  const token = await getAccessToken();

  const res = await fetch(
    `${baseUrl}/v2/checkout/orders/${paypalOrderId}/capture`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!res.ok) return { success: false };

  const data = await res.json();
  const capture = data.purchase_units?.[0]?.payments?.captures?.[0];

  return {
    success: data.status === "COMPLETED",
    transactionId: capture?.id,
  };
}
