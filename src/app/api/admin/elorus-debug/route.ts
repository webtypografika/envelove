import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    // Read Elorus settings from DB
    const rows = await prisma.setting.findMany({
      where: { key: { startsWith: "int_ELORUS" } },
    });
    const settings: Record<string, string> = {};
    for (const row of rows) {
      settings[row.key.slice(4)] = row.value;
    }

    const apiKey = settings.ELORUS_API_KEY || "";
    const organization = settings.ELORUS_ORGANIZATION || "";
    const env = settings.ELORUS_ENV || "";

    if (!apiKey || !organization) {
      return NextResponse.json({ error: "Missing API key or Organization ID" });
    }

    const baseUrl =
      env === "sandbox"
        ? "https://sandbox.elorus.com/v1.1"
        : "https://api.elorus.com/v1.1";

    const hdrs = {
      Authorization: `Token ${apiKey}`,
      "Content-Type": "application/json",
      "X-Elorus-Organization": organization,
    };

    // Fetch taxes
    const taxRes = await fetch(`${baseUrl}/taxes/`, { headers: hdrs });
    const taxData = taxRes.ok ? await taxRes.json() : { error: taxRes.status };
    const taxes = (taxData.results || taxData || []).map(
      (t: { id: string; title: string; percentage: string; aade_type: string }) => ({
        id: t.id,
        title: t.title,
        percentage: t.percentage,
        aade_type: t.aade_type,
      })
    );

    // Fetch document types
    const docRes = await fetch(`${baseUrl}/documenttypes/`, { headers: hdrs });
    const docData = docRes.ok ? await docRes.json() : { error: docRes.status };
    const documentTypes = (docData.results || docData || []).map(
      (d: { id: string; name: string; title: string; category: string; mydata_document_type: string }) => ({
        id: d.id,
        name: d.name || d.title,
        category: d.category,
        mydata_document_type: d.mydata_document_type,
      })
    );

    // Fetch valid tax_office choices via OPTIONS on contacts
    let taxOfficeChoices: { value: string; display_name: string }[] = [];
    try {
      const optRes = await fetch(`${baseUrl}/contacts/`, { method: "OPTIONS", headers: hdrs });
      if (optRes.ok) {
        const optData = await optRes.json();
        taxOfficeChoices = optData?.actions?.POST?.tax_office?.choices || [];
      }
    } catch { /* ignore */ }

    // Fetch last invoice
    const invRes = await fetch(`${baseUrl}/invoices/?page_size=1&ordering=-created`, { headers: hdrs });
    const invData = invRes.ok ? await invRes.json() : { error: invRes.status };
    const lastInvoice = invData.results?.[0] || null;

    let fullInvoice = null;
    if (lastInvoice?.id) {
      const fullRes = await fetch(`${baseUrl}/invoices/${lastInvoice.id}/`, { headers: hdrs });
      fullInvoice = fullRes.ok ? await fullRes.json() : null;
    }

    return NextResponse.json({
      baseUrl,
      configuredSettings: {
        ELORUS_ENV: env || "(not set, default production)",
        ELORUS_DOC_TYPE: settings.ELORUS_DOC_TYPE || "(not set, auto-fetch)",
        ELORUS_DOC_TYPE_RETAIL: settings.ELORUS_DOC_TYPE_RETAIL || "(not set, default 1299029745823909678)",
        ELORUS_TAX_ID: settings.ELORUS_TAX_ID || "(not set, auto-fetch)",
        ELORUS_MYDATA_TYPE: settings.ELORUS_MYDATA_TYPE || "(not set, default 1.1)",
        ELORUS_MYDATA_TYPE_RETAIL: settings.ELORUS_MYDATA_TYPE_RETAIL || "(not set, default 11.1)",
        ELORUS_CLASS_CATEGORY: settings.ELORUS_CLASS_CATEGORY || "(not set, default category1_1)",
        ELORUS_CLASS_TYPE: settings.ELORUS_CLASS_TYPE || "(not set, default E3_561_001)",
      },
      taxOfficeChoices: taxOfficeChoices.slice(0, 20),
      taxOfficeCount: taxOfficeChoices.length,
      availableTaxes: taxes,
      availableDocumentTypes: documentTypes,
      lastInvoice: fullInvoice,
    });
  } catch (err) {
    return NextResponse.json({
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
