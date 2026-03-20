/**
 * ACS Courier Integration
 *
 * Required env vars:
 *   ACS_API_KEY      - API key from ACS
 *   ACS_COMPANY_ID   - Your ACS company/account ID
 *   ACS_PASSWORD     - ACS account password
 *   ACS_BILLING_CODE - ACS billing code
 */

const BASE_URL = "https://webservices.acscourier.net/ACSRestServices/api";

const authHeaders = () => ({
  "Content-Type": "application/json",
  AcsApiKey: process.env.ACS_API_KEY!,
});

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
  description?: string;
}

export async function createAcsShipment(params: ShipmentParams): Promise<{
  voucherNumber: string;
  trackingNumber: string;
}> {
  const res = await fetch(`${BASE_URL}/ACSCreateVoucher`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      ACSAlias: "ACS_CREATE_VOUCHER",
      Company_ID: process.env.ACS_COMPANY_ID,
      Company_Password: process.env.ACS_PASSWORD,
      Billing_Code: process.env.ACS_BILLING_CODE,
      Pickup_Date: new Date().toISOString().slice(0, 10),
      Sender: "", // Filled from ACS account
      Recipient_Name: params.recipientName,
      Recipient_Address: params.recipientAddress,
      Recipient_Address_Number: "",
      Recipient_Zipcode: params.recipientZip,
      Recipient_Region: params.recipientCity,
      Recipient_Phone: params.recipientPhone,
      Acs_Delivery_Products: "NEXTDAY",
      Weight: params.weight || 0.5,
      Dimension1: 20,
      Dimension2: 15,
      Dimension3: 5,
      Items_Number: 1,
      Is_Cash_On_Delivery: params.isCod ? 1 : 0,
      Cash_On_Delivery_Cost: params.isCod ? params.codAmount : 0,
      Reference_Key1: params.orderNumber,
      Description: params.description || `Παραγγελία ${params.orderNumber}`,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`ACS shipment creation failed: ${err}`);
  }

  const data = await res.json();

  if (!data.ACSOutputResponce?.ACSValueOutput) {
    throw new Error("ACS returned unexpected response");
  }

  return {
    voucherNumber: data.ACSOutputResponce.ACSValueOutput.Voucher_No,
    trackingNumber: data.ACSOutputResponce.ACSValueOutput.Voucher_No,
  };
}

export async function getAcsTracking(trackingNumber: string): Promise<{
  status: string;
  lastUpdate: string;
  events: { date: string; description: string; location: string }[];
}> {
  const res = await fetch(`${BASE_URL}/ACSTrackTrace`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      ACSAlias: "ACS_TRACKTRACE",
      Company_ID: process.env.ACS_COMPANY_ID,
      Company_Password: process.env.ACS_PASSWORD,
      Voucher_No: trackingNumber,
    }),
  });

  if (!res.ok) throw new Error("ACS tracking failed");

  const data = await res.json();
  const tracking = data.ACSOutputResponce?.ACSTableOutput?.Table_Data || [];

  return {
    status: tracking[0]?.Status_Description || "Άγνωστο",
    lastUpdate: tracking[0]?.Delivery_DateTime || "",
    events: tracking.map(
      (t: { Delivery_DateTime: string; Status_Description: string; Delivery_Station: string }) => ({
        date: t.Delivery_DateTime,
        description: t.Status_Description,
        location: t.Delivery_Station,
      })
    ),
  };
}

export async function printAcsVoucher(voucherNumber: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/ACSPrintVoucher`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      ACSAlias: "ACS_PRINT_VOUCHER",
      Company_ID: process.env.ACS_COMPANY_ID,
      Company_Password: process.env.ACS_PASSWORD,
      Voucher_No: voucherNumber,
      Print_Type: 2, // A4 format
    }),
  });

  if (!res.ok) throw new Error("ACS voucher print failed");

  const data = await res.json();
  return data.ACSOutputResponce?.ACSValueOutput?.Voucher_Pdf_Base64 || "";
}
