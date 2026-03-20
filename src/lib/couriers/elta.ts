/**
 * ELTA Courier Integration
 *
 * Required env vars:
 *   ELTA_USERNAME   - ELTA Courier username
 *   ELTA_PASSWORD   - ELTA Courier password
 *   ELTA_API_KEY    - ELTA API key
 */

const BASE_URL = "https://api.elta-courier.gr/v1";

async function getAuthToken(): Promise<string> {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: process.env.ELTA_USERNAME,
      password: process.env.ELTA_PASSWORD,
      apiKey: process.env.ELTA_API_KEY,
    }),
  });

  if (!res.ok) throw new Error("ELTA auth failed");
  const data = await res.json();
  return data.token;
}

interface ShipmentParams {
  orderNumber: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  recipientCity: string;
  recipientZip: string;
  isCod: boolean;
  codAmount?: number;
  weight?: number;
}

export async function createEltaShipment(params: ShipmentParams): Promise<{
  voucherNumber: string;
  trackingNumber: string;
}> {
  const token = await getAuthToken();

  const res = await fetch(`${BASE_URL}/shipments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      service_type: "COURIER",
      recipient: {
        name: params.recipientName,
        phone: params.recipientPhone,
        address: params.recipientAddress,
        city: params.recipientCity,
        postal_code: params.recipientZip,
        country: "GR",
      },
      parcel: {
        weight: params.weight || 0.5,
        length: 20,
        width: 15,
        height: 5,
      },
      cod: params.isCod
        ? { amount: params.codAmount, currency: "EUR" }
        : undefined,
      reference: params.orderNumber,
      comments: `Παραγγελία ${params.orderNumber}`,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`ELTA shipment creation failed: ${err}`);
  }

  const data = await res.json();
  return {
    voucherNumber: data.voucher_number,
    trackingNumber: data.tracking_number,
  };
}

export async function getEltaTracking(trackingNumber: string): Promise<{
  status: string;
  lastUpdate: string;
  events: { date: string; description: string; location: string }[];
}> {
  const token = await getAuthToken();

  const res = await fetch(`${BASE_URL}/tracking/${trackingNumber}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) throw new Error("ELTA tracking failed");

  const data = await res.json();
  return {
    status: data.current_status || "Άγνωστο",
    lastUpdate: data.last_update || "",
    events: (data.events || []).map(
      (e: { timestamp: string; description: string; location: string }) => ({
        date: e.timestamp,
        description: e.description,
        location: e.location,
      })
    ),
  };
}
