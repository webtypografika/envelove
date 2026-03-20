/**
 * Elorus Invoicing Integration
 *
 * Credentials are read from:
 *   1. Environment variables (ELORUS_API_KEY, ELORUS_ORGANIZATION, ELORUS_ENV)
 *   2. Database settings with int_ prefix (set via Admin > Integrations)
 */

import { prisma } from "@/lib/db";
import { doyNameToCode } from "@/lib/doy-codes";

interface ElorusConfig {
  apiKey: string;
  organization: string;
  env: string;
  docType: string;
  docTypeRetail: string;
  taxId: string;
  myDataType: string;
  myDataTypeRetail: string;
  classCategory: string;
  classType: string;
}

async function getConfig(): Promise<ElorusConfig> {
  // Read integration settings from DB (int_ prefixed keys)
  const rows = await prisma.setting.findMany({
    where: { key: { startsWith: "int_ELORUS" } },
  });
  const data: Record<string, string> = {};
  for (const row of rows) {
    // Strip int_ prefix to get original key name
    data[row.key.slice(4)] = row.value;
  }

  const apiKey = process.env.ELORUS_API_KEY || data.ELORUS_API_KEY || "";
  const organization = process.env.ELORUS_ORGANIZATION || data.ELORUS_ORGANIZATION || "";
  const env = process.env.ELORUS_ENV || data.ELORUS_ENV || "";

  if (!apiKey) throw new Error("ELORUS_API_KEY not configured — set it in Admin > API");
  if (!organization) throw new Error("ELORUS_ORGANIZATION not configured — set it in Admin > API");

  return {
    apiKey, organization, env,
    docType: data.ELORUS_DOC_TYPE || "",
    docTypeRetail: data.ELORUS_DOC_TYPE_RETAIL || "",
    taxId: data.ELORUS_TAX_ID || "",
    myDataType: data.ELORUS_MYDATA_TYPE || "1.1",
    myDataTypeRetail: data.ELORUS_MYDATA_TYPE_RETAIL || "11.1",
    classCategory: data.ELORUS_CLASS_CATEGORY || "category1_1",
    classType: data.ELORUS_CLASS_TYPE || "E3_561_001",
  };
}

function getBaseUrl(config: ElorusConfig): string {
  if (config.env === "sandbox") {
    return "https://sandbox.elorus.com/v1.1";
  }
  return "https://api.elorus.com/v1.1";
}

function makeHeaders(config: ElorusConfig) {
  return {
    Authorization: `Token ${config.apiKey}`,
    "Content-Type": "application/json",
    "X-Elorus-Organization": config.organization,
  };
}

interface ElorusContact {
  company: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  afm?: string;
  doy?: string;
  address?: string;
  city?: string;
  zip?: string;
}

// Find or create contact in Elorus
async function findOrCreateContact(
  contact: ElorusContact,
  config: ElorusConfig,
  taxId: string
): Promise<string> {
  const baseUrl = getBaseUrl(config);
  const hdrs = makeHeaders(config);

  // Search by AFM first, then by email
  const searchTerm = contact.afm || contact.email;
  if (searchTerm) {
    const searchRes = await fetch(
      `${baseUrl}/contacts/?search=${encodeURIComponent(searchTerm)}`,
      { headers: hdrs }
    );
    const searchData = await searchRes.json();
    if (searchData.results?.length > 0) {
      const existingId = searchData.results[0].id;
      // Update contact with current name/details
      const displayName = contact.company || contact.firstName || "";
      if (displayName) {
        const nameParts = (contact.firstName || "").split(" ");
        await fetch(`${baseUrl}/contacts/${existingId}/`, {
          method: "PATCH",
          headers: hdrs,
          body: JSON.stringify({
            company: displayName,
            first_name: nameParts[0] || "",
            last_name: nameParts.slice(1).join(" ") || contact.lastName || "",
          }),
        });
      }
      return existingId;
    }
  }

  // Create new contact
  const nameParts = (contact.firstName || "").split(" ");
  const taxOfficeCode = contact.doy ? doyNameToCode(contact.doy) : null;
  const contactPayload = {
    company: contact.company || `${contact.firstName} ${contact.lastName || ""}`.trim(),
    first_name: nameParts[0] || "",
    last_name: nameParts.slice(1).join(" ") || contact.lastName || "",
    email: contact.email ? [{ email: contact.email, primary: true }] : [],
    phones: contact.phone ? [{ number: contact.phone, primary: true }] : [],
    vat_number: contact.afm || "",
    ...(taxOfficeCode ? { tax_office: taxOfficeCode } : {}),
    addresses: contact.address
      ? [
          {
            address: contact.address,
            city: contact.city || "",
            zip: contact.zip || "",
            country: "GR",
          },
        ]
      : [],
    client_type: contact.afm ? 1 : 4,
    is_client: true,
    is_supplier: false,
    default_currency: "EUR",
    default_taxes: [taxId],
  };

  let res = await fetch(`${baseUrl}/contacts/`, {
    method: "POST",
    headers: hdrs,
    body: JSON.stringify(contactPayload),
  });

  // If tax_office was rejected, retry without it
  if (!res.ok && taxOfficeCode) {
    const errText = await res.text();
    if (errText.includes("tax_office")) {
      console.warn(`Elorus rejected tax_office "${taxOfficeCode}" for DOY "${contact.doy}", retrying without it`);
      const { tax_office: _, ...payloadWithoutTax } = contactPayload;
      res = await fetch(`${baseUrl}/contacts/`, {
        method: "POST",
        headers: hdrs,
        body: JSON.stringify(payloadWithoutTax),
      });
    }
  }

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Elorus contact creation failed: ${err}`);
  }

  const data = await res.json();
  return data.id;
}

interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

interface CreateInvoiceParams {
  orderNumber: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAfm?: string;
  codFee?: number;
  customerDoy?: string;
  customerAddress?: string;
  customerCity?: string;
  customerZip?: string;
  customerCompany?: string;
  items: InvoiceItem[];
  shippingCost: number;
}

// Cache for document type and tax IDs (fetched once per process)
// NOTE: In serverless (Vercel), these reset on each cold start
let cachedDocType: string | null = null;
let cachedTaxId: string | null = null;

async function getInvoiceDocType(baseUrl: string, hdrs: Record<string, string>): Promise<string> {
  if (cachedDocType) return cachedDocType;
  const res = await fetch(`${baseUrl}/documenttypes/`, { headers: hdrs });
  if (!res.ok) throw new Error("Failed to fetch Elorus document types");
  const data = await res.json();
  // Find invoice type by various possible field names
  const types = data.results || data;
  const invoice =
    types.find((d: Record<string, string>) => d.category === "invoice") ||
    types.find((d: Record<string, string>) => d.name === "Τιμολόγιο") ||
    types.find((d: Record<string, string>) => d.title === "Τιμολόγιο") ||
    types.find((d: Record<string, string>) => d.name === "Invoice") ||
    types.find((d: Record<string, string>) => d.name?.includes("Τιμολόγιο") && !d.name?.includes("Δελτίο") && !d.name?.includes("Πιστωτικό") && !d.name?.includes("παροχής"));
  if (!invoice) {
    const available = types.map((d: Record<string, string>) => `${d.id}: ${d.name || d.title || d.category || "?"}`).join(", ");
    throw new Error(`No invoice document type found. Available: ${available}`);
  }
  cachedDocType = invoice.id;
  return cachedDocType!;
}

async function getDefaultTax(baseUrl: string, hdrs: Record<string, string>): Promise<string> {
  if (cachedTaxId) return cachedTaxId;
  const res = await fetch(`${baseUrl}/taxes/`, { headers: hdrs });
  if (!res.ok) throw new Error("Failed to fetch Elorus taxes");
  const data = await res.json();
  const taxes = data.results || data;
  // Find 24% VAT (standard Greek rate) by aade_type=1 (standard VAT) and ~24%
  const vat24 = taxes.find(
    (t: { percentage: string; aade_type: number }) =>
      t.aade_type === 1 && Math.abs(parseFloat(t.percentage) - 24) < 0.01
  ) || taxes.find(
    (t: { percentage: string }) => Math.abs(parseFloat(t.percentage) - 24) < 0.01
  );
  const tax = vat24 || taxes[0];
  if (!tax) throw new Error(`No tax rates found. Raw: ${JSON.stringify(data).slice(0, 500)}`);
  console.log("Elorus tax found:", JSON.stringify(tax));
  cachedTaxId = tax.id;
  return cachedTaxId!;
}

export async function createInvoice(
  params: CreateInvoiceParams
): Promise<{ invoiceId: string; invoiceNumber: string }> {
  const config = await getConfig();
  const baseUrl = getBaseUrl(config);
  const hdrs = makeHeaders(config);

  // Determine if retail (no AFM) or invoice (with AFM)
  const isRetail = !params.customerAfm;

  // Use configured IDs or auto-fetch from API
  const docTypeId = isRetail
    ? (config.docTypeRetail || "1299029745823909678")  // Απόδειξη λιανικής
    : (config.docType || await getInvoiceDocType(baseUrl, hdrs));  // Τιμολόγιο
  const taxId = config.taxId || await getDefaultTax(baseUrl, hdrs);

  // Find or create contact
  const contactId = await findOrCreateContact(
    {
      company: params.customerCompany || params.customerName,
      firstName: params.customerName,
      email: params.customerEmail,
      phone: params.customerPhone,
      afm: params.customerAfm,
      doy: params.customerDoy,
      address: params.customerAddress,
      city: params.customerCity,
      zip: params.customerZip,
    },
    config,
    taxId
  );

  // Build invoice items — prices include VAT, Elorus needs net (pre-VAT)
  // VAT rate 24%: net = gross / 1.24
  const vatRate = 1.24;
  // Retail receipts use different classification type
  const classType = isRetail ? "E3_561_003" : config.classType;
  const invoiceItems = params.items.map((item) => {
    const netPrice = item.unitPrice / vatRate;
    return {
      title: item.description,
      quantity: `${item.quantity}`,
      unit_value: netPrice.toFixed(5),
      unit_total: (netPrice * item.quantity).toFixed(5),
      unit_measure: 0,
      taxes: [taxId],
      mydata_classification_category: config.classCategory,
      mydata_classification_type: classType,
    };
  });

  // Add shipping as line item if applicable
  if (params.shippingCost > 0) {
    const netShipping = params.shippingCost / vatRate;
    invoiceItems.push({
      title: "Έξοδα αποστολής",
      quantity: "1",
      unit_value: netShipping.toFixed(5),
      unit_total: netShipping.toFixed(5),
      unit_measure: 0,
      taxes: [taxId],
      mydata_classification_category: config.classCategory,
      mydata_classification_type: classType,
    });
  }

  // Add COD fee as line item if applicable
  if (params.codFee && params.codFee > 0) {
    const netCod = params.codFee / vatRate;
    invoiceItems.push({
      title: "Αντικαταβολή",
      quantity: "1",
      unit_value: netCod.toFixed(5),
      unit_total: netCod.toFixed(5),
      unit_measure: 0,
      taxes: [taxId],
      mydata_classification_category: config.classCategory,
      mydata_classification_type: classType,
    });
  }

  const invoiceBody = {
    client: contactId,
    documenttype: docTypeId,
    date: new Date().toISOString().slice(0, 10),
    draft: true,
    items: invoiceItems,
    calculator_mode: "initial",
    currency_code: "EUR",
    exchange_rate: "1.000000",
    custom_id: params.orderNumber,
    mydata_document_type: isRetail ? config.myDataTypeRetail : config.myDataType,
    client_vat_number: params.customerAfm || "000000000",
    client_display_name: params.customerCompany || params.customerName,
    client_contact_person: params.customerName,
  };
  console.log("Elorus invoice request:", JSON.stringify(invoiceBody));

  const res = await fetch(`${baseUrl}/invoices/`, {
    method: "POST",
    headers: hdrs,
    body: JSON.stringify(invoiceBody),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Elorus invoice failed: ${err} | Used: docType=${docTypeId}, mydata=${invoiceBody.mydata_document_type}, taxId=${taxId}, isRetail=${isRetail}`);
  }

  const data = await res.json();
  return {
    invoiceId: data.id,
    invoiceNumber: data.number || data.id,
  };
}

/**
 * Search Elorus contacts by AFM. Returns contact data or null if not found.
 */
export async function searchContactByAfm(
  afm: string
): Promise<{ name: string; address: string; zip: string; city: string; doy: string } | null> {
  const config = await getConfig();
  const baseUrl = getBaseUrl(config);
  const hdrs = makeHeaders(config);

  const res = await fetch(
    `${baseUrl}/contacts/?search=${encodeURIComponent(afm)}`,
    { headers: hdrs }
  );

  if (!res.ok) return null;

  const data = await res.json();
  if (!data.results?.length) return null;

  const contact = data.results[0];
  const addr = contact.addresses?.[0];

  return {
    name: contact.company || `${contact.first_name || ""} ${contact.last_name || ""}`.trim(),
    address: addr?.address || "",
    zip: addr?.zip || "",
    city: addr?.city || "",
    doy: contact.tax_office_name || "",
  };
}

/**
 * Create or update a contact in Elorus from AADE data.
 */
export async function createContactFromAade(
  afm: string,
  aadeData: { name: string; address: string; zip: string; city: string; doy: string; activity?: string }
): Promise<void> {
  const config = await getConfig();
  const baseUrl = getBaseUrl(config);
  const hdrs = makeHeaders(config);
  const taxId = config.taxId || await getDefaultTax(baseUrl, hdrs);

  // Check if contact already exists
  const searchRes = await fetch(
    `${baseUrl}/contacts/?search=${encodeURIComponent(afm)}`,
    { headers: hdrs }
  );
  const searchData = await searchRes.json();

  if (searchData.results?.length) {
    // Update existing contact
    const existingId = searchData.results[0].id;
    await fetch(`${baseUrl}/contacts/${existingId}/`, {
      method: "PATCH",
      headers: hdrs,
      body: JSON.stringify({
        company: aadeData.name,
        vat_number: afm,
        ...(aadeData.doy && doyNameToCode(aadeData.doy) ? { tax_office: doyNameToCode(aadeData.doy) } : {}),
        addresses: [{
          address: aadeData.address,
          city: aadeData.city,
          zip: aadeData.zip,
          country: "GR",
        }],
      }),
    });
    return;
  }

  // Create new contact
  await fetch(`${baseUrl}/contacts/`, {
    method: "POST",
    headers: hdrs,
    body: JSON.stringify({
      company: aadeData.name,
      first_name: "",
      last_name: "",
      vat_number: afm,
      ...(aadeData.doy && doyNameToCode(aadeData.doy) ? { tax_office: doyNameToCode(aadeData.doy) } : {}),
      addresses: [{
        address: aadeData.address,
        city: aadeData.city,
        zip: aadeData.zip,
        country: "GR",
      }],
      client_type: 1,
      is_client: true,
      is_supplier: false,
      default_currency: "EUR",
      default_taxes: [taxId],
    }),
  });
}

export async function getInvoicePdf(invoiceId: string): Promise<Buffer> {
  const config = await getConfig();
  const baseUrl = getBaseUrl(config);
  const hdrs = makeHeaders(config);

  const res = await fetch(`${baseUrl}/invoices/${invoiceId}/pdf/`, {
    headers: hdrs,
  });

  if (!res.ok) throw new Error("Failed to fetch invoice PDF");
  const arrayBuffer = await res.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
