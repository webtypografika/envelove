/**
 * Nexday (Hermes) Courier Integration — API v5.0
 *
 * Token source: NEXDAY_TOKEN env var, or admin integrations settings
 */

import { prisma } from "@/lib/db";

const BASE_URL = "https://app.nexday.gr/api/v5.0";

async function getToken(): Promise<string> {
  if (process.env.NEXDAY_TOKEN) return process.env.NEXDAY_TOKEN;
  const row = await prisma.setting.findUnique({ where: { key: "int_NEXDAY_TOKEN" } });
  if (row?.value) return row.value;
  throw new Error("NEXDAY_TOKEN not configured — set it in Admin > Integrations");
}

function authHeaders(token: string, json = true): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };
  if (json) headers["Content-Type"] = "application/json";
  return headers;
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
  notes?: string;
  saturdayDelivery?: boolean;
  samedayDelivery?: boolean;
}

export async function createNexdayShipment(params: ShipmentParams): Promise<{
  voucherNumber: string;
  trackingNumber: string;
}> {
  const token = await getToken();
  const res = await fetch(`${BASE_URL}/CreateVoucher`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      ReceiverName: params.recipientName,
      ReceiverAddress: params.recipientAddress,
      ReceiverCity: params.recipientCity,
      ReceiverPostal: parseInt(params.recipientZip, 10),
      ReceiverTelephone: params.recipientPhone,
      Notes: params.notes || `Παραγγελία ${params.orderNumber}`,
      OrderID: params.orderNumber,
      Cod: params.isCod ? params.codAmount ?? 0 : undefined,
      ParcelWeight: params.weight ? Math.max(1, Math.round(params.weight)) : 1,
      ServiceSavvato: params.saturdayDelivery ? 1 : undefined,
      ServiceSameday: params.samedayDelivery ? 1 : undefined,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Nexday shipment creation failed (${res.status}): ${err}`);
  }

  const data = await res.json();

  if (!data.success) {
    throw new Error(`Nexday error: ${data.message}`);
  }

  return {
    voucherNumber: String(data.voucher),
    trackingNumber: String(data.voucher),
  };
}

export async function getNexdayTracking(voucher: string): Promise<{
  status: string;
  lastUpdate: string;
  events: { date: string; description: string }[];
}> {
  const res = await fetch(
    `${BASE_URL}/GetVoucherFullTrackingStatus?voucher=${voucher}`,
    { headers: authHeaders(await getToken(), false) }
  );

  if (!res.ok) throw new Error("Nexday tracking failed");

  const data = await res.json();

  if (!data.success) {
    throw new Error(`Nexday tracking error: ${data.message}`);
  }

  const events = (data.data || []) as {
    status_id: number;
    status: string;
    date: string;
    additional_data: unknown;
  }[];

  return {
    status: events[events.length - 1]?.status || "Άγνωστο",
    lastUpdate: events[events.length - 1]?.date || "",
    events: events.map((e) => ({
      date: e.date,
      description: e.status,
    })),
  };
}

export async function getNexdayLastStatus(voucher: string): Promise<string> {
  const res = await fetch(
    `${BASE_URL}/GetVoucherLastStatus?voucher=${voucher}`,
    { headers: authHeaders(await getToken(), false) }
  );

  if (!res.ok) throw new Error("Nexday status check failed");

  const data = await res.json();
  return data.success ? data.data : "Άγνωστο";
}

export async function printNexdayVoucher(
  vouchers: string[],
  type: "a4" | "a6" = "a4"
): Promise<ArrayBuffer> {
  const res = await fetch(
    `${BASE_URL}/PrintVouchers?type=${type}&vouchers=${vouchers.join(",")}`,
    { headers: authHeaders(await getToken(), false) }
  );

  if (!res.ok) {
    // Check if it's a JSON error response
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const data = await res.json();
      throw new Error(`Nexday print error: ${data.message}`);
    }
    throw new Error("Nexday voucher print failed");
  }

  // Success returns a PDF
  return res.arrayBuffer();
}

export async function editNexdayVoucher(
  voucher: string,
  params: Partial<ShipmentParams>
): Promise<void> {
  const token = await getToken();
  const res = await fetch(`${BASE_URL}/EditVoucher`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify({
      voucher: parseInt(voucher, 10),
      ReceiverName: params.recipientName,
      ReceiverAddress: params.recipientAddress,
      ReceiverCity: params.recipientCity,
      ReceiverPostal: params.recipientZip ? parseInt(params.recipientZip, 10) : undefined,
      ReceiverTelephone: params.recipientPhone,
      Notes: params.notes,
      OrderID: params.orderNumber,
      Cod: params.isCod ? params.codAmount ?? 0 : undefined,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Nexday edit failed: ${err}`);
  }

  const data = await res.json();
  if (!data.success) {
    throw new Error(`Nexday edit error: ${data.message}`);
  }
}

export async function getNexdayVouchers(): Promise<
  {
    voucher: string;
    receiverName: string;
    receiverCity: string;
    status: string;
    cod: number;
    createdDate: string;
    orderID: string;
  }[]
> {
  const token = await getToken();
  const res = await fetch(`${BASE_URL}/GetVouchers`, {
    headers: authHeaders(token, false),
  });

  if (!res.ok) throw new Error("Nexday GetVouchers failed");

  const data = await res.json();
  if (!data.success) return [];

  return (data.data || []).map(
    (v: {
      voucher: string;
      ReceiverName: string;
      ReceiverCity: string;
      status: string;
      Cod: number;
      CreatedDate: string;
      OrderID: string;
    }) => ({
      voucher: v.voucher,
      receiverName: v.ReceiverName,
      receiverCity: v.ReceiverCity,
      status: v.status,
      cod: v.Cod,
      createdDate: v.CreatedDate,
      orderID: v.OrderID,
    })
  );
}
