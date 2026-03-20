import { NextResponse } from "next/server";
import { getShippingSettings } from "@/lib/settings";

// GET /api/settings/shipping — public endpoint for checkout
export async function GET() {
  try {
    const settings = await getShippingSettings();
    return NextResponse.json(settings);
  } catch (err) {
    console.error("Failed to load shipping settings:", err);
    // Return defaults so checkout still works
    return NextResponse.json({
      shippingCost: 3.5,
      freeShippingThreshold: 50,
      codSurcharge: 2,
      inStorePickup: true,
    });
  }
}
