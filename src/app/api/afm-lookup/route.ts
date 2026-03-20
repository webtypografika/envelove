import { NextRequest, NextResponse } from "next/server";
import { validateAfm } from "@/lib/afm-validation";
import { lookupAfm } from "@/lib/aade";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const afm = (body.afm || "").trim();

    // Validate AFM
    const validation = validateAfm(afm);
    if (!validation.valid) {
      return NextResponse.json({ success: false, error: validation.error }, { status: 400 });
    }

    // Look up AFM via AADE
    const aadeResult = await lookupAfm(afm);

    return NextResponse.json({
      success: true,
      name: aadeResult.commercialName || aadeResult.name,
      address: aadeResult.address,
      zip: aadeResult.zip,
      city: aadeResult.city,
      doy: aadeResult.doy,
      activity: aadeResult.activity,
      activities: aadeResult.activities,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Άγνωστο σφάλμα";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
