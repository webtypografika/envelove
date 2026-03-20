/**
 * AADE (Greek Tax Authority) SOAP client for AFM lookup.
 *
 * Credentials are read from:
 *   1. Database settings with int_ prefix (set via Admin > Integrations)
 *   2. Environment variables as fallback (AADE_USERNAME, AADE_PASSWORD, AADE_AFM)
 */

import { prisma } from "@/lib/db";

interface AadeConfig {
  username: string;
  password: string;
  afm: string; // Our own AFM (the caller's AFM)
}

async function getConfig(): Promise<AadeConfig> {
  const rows = await prisma.setting.findMany({
    where: { key: { startsWith: "int_AADE" } },
  });
  const data: Record<string, string> = {};
  for (const row of rows) {
    data[row.key.slice(4)] = row.value;
  }

  const username = process.env.AADE_USERNAME || data.AADE_USERNAME || "";
  const password = process.env.AADE_PASSWORD || data.AADE_PASSWORD || "";
  const afm = process.env.AADE_AFM || data.AADE_AFM || "";

  if (!username) throw new Error("AADE_USERNAME not configured — set it in Admin > Integrations");
  if (!password) throw new Error("AADE_PASSWORD not configured — set it in Admin > Integrations");
  if (!afm) throw new Error("AADE_AFM not configured — set it in Admin > Integrations");

  return { username, password, afm };
}

/** Escape special XML characters in string values */
function xmlEscape(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export interface AadeActivity {
  code: string;
  description: string;
  kind: string; // "ΚΥΡΙΑ" | "ΔΕΥΤΕΡΕΥΟΥΣΑ"
}

export interface AadeLookupResult {
  name: string;
  commercialName: string;
  doy: string;
  address: string;
  zip: string;
  city: string;
  activity: string;
  activities: AadeActivity[];
}

/** Extract text content of an XML element by tag name */
function extractTag(xml: string, tag: string): string {
  const regex = new RegExp(`<(?:[a-z0-9]+:)?${tag}[^>]*>([^<]*)</`, "i");
  const match = xml.match(regex);
  return match?.[1]?.trim() || "";
}

/** Extract all activity items from firm_act_tab */
function extractActivities(xml: string): AadeActivity[] {
  const activities: AadeActivity[] = [];
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)];
  for (const item of items) {
    const code = item[1].match(/<firm_act_code[^>]*>([^<]*)/)?.[1]?.trim() || "";
    const description = item[1].match(/<firm_act_descr[^>]*>([^<]*)/)?.[1]?.trim() || "";
    const kind = item[1].match(/<firm_act_kind_descr[^>]*>([^<]*)/)?.[1]?.trim() || "";
    if (code || description) {
      activities.push({ code, description, kind });
    }
  }
  return activities;
}

/**
 * Look up a Greek AFM via AADE's SOAP service.
 * Returns company data or throws on error.
 */
export async function lookupAfm(targetAfm: string): Promise<AadeLookupResult> {
  const config = await getConfig();

  const soapBody = `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"
  xmlns:rgws="http://rgwspublic2/RgWsPublic2Service"
  xmlns:rg="http://rgwspublic2/RgWsPublic2">
  <soap:Header>
    <wsse:Security xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd">
      <wsse:UsernameToken>
        <wsse:Username>${xmlEscape(config.username)}</wsse:Username>
        <wsse:Password>${xmlEscape(config.password)}</wsse:Password>
      </wsse:UsernameToken>
    </wsse:Security>
  </soap:Header>
  <soap:Body>
    <rgws:rgWsPublic2AfmMethod>
      <rgws:INPUT_REC>
        <rg:afm_called_by>${xmlEscape(config.afm)}</rg:afm_called_by>
        <rg:afm_called_for>${xmlEscape(targetAfm)}</rg:afm_called_for>
      </rgws:INPUT_REC>
    </rgws:rgWsPublic2AfmMethod>
  </soap:Body>
</soap:Envelope>`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  let response: Response;
  try {
    response = await fetch(
      "https://www1.gsis.gr/wsaade/RgWsPublic2/RgWsPublic2",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/soap+xml; charset=utf-8",
        },
        body: soapBody,
        signal: controller.signal,
      }
    );
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error("Η σύνδεση με ΑΑΔΕ έληξε (timeout). Δοκιμάστε ξανά.");
    }
    throw new Error("Αδυναμία σύνδεσης με ΑΑΔΕ. Δοκιμάστε αργότερα.");
  } finally {
    clearTimeout(timeout);
  }

  const xml = await response.text();

  if (!response.ok) {
    // Check for SOAP fault
    const faultString = extractTag(xml, "faultstring");
    if (faultString) {
      throw new Error(`ΑΑΔΕ: ${faultString}`);
    }
    throw new Error(`ΑΑΔΕ HTTP ${response.status}: ${xml.slice(0, 200)}`);
  }

  // Check for AADE error codes in response
  const errorCode = extractTag(xml, "error_code");
  if (errorCode && errorCode !== "0") {
    const errorDescr = extractTag(xml, "error_descr") || "Άγνωστο σφάλμα ΑΑΔΕ";
    throw new Error(errorDescr);
  }

  // Parse company data from response
  const name = extractTag(xml, "onomasia");
  const commercialName = extractTag(xml, "commer_title");
  const doyDescr = extractTag(xml, "doy_descr");
  const street = extractTag(xml, "postal_address");
  const streetNo = extractTag(xml, "postal_address_no");
  const zip = extractTag(xml, "postal_zip_code");
  const city = extractTag(xml, "postal_area_description");
  const activities = extractActivities(xml);
  const activity = activities.find(a => a.kind === "ΚΥΡΙΑ")?.description || extractTag(xml, "firm_act_descr");

  if (!name) {
    throw new Error("Δεν βρέθηκαν στοιχεία για αυτό το ΑΦΜ.");
  }

  const address = streetNo ? `${street} ${streetNo}` : street;

  return {
    name,
    commercialName,
    doy: doyDescr,
    address,
    zip,
    city,
    activity,
    activities,
  };
}
