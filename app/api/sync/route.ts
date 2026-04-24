import { NextResponse, type NextRequest } from "next/server";
import { GeoPoint, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

const COLLECTION = "incidents";
const BATCH_LIMIT = 400;

type IncomingIncident = {
  id?: string;
  company_name?: string;
  corporate_id?: string;
  address_raw?: string;
  location?: { lat: number; lng: number } | { latitude: number; longitude: number };
  category?: string;
  violation_type?: string;
  description?: string;
  published_at?: string | number | Date;
  source_url?: string;
};

function normalizeLocation(
  loc: IncomingIncident["location"],
): GeoPoint | null {
  if (!loc || typeof loc !== "object") return null;
  if ("lat" in loc && "lng" in loc && typeof loc.lat === "number" && typeof loc.lng === "number") {
    return new GeoPoint(loc.lat, loc.lng);
  }
  if (
    "latitude" in loc &&
    "longitude" in loc &&
    typeof loc.latitude === "number" &&
    typeof loc.longitude === "number"
  ) {
    return new GeoPoint(loc.latitude, loc.longitude);
  }
  return null;
}

function normalizeDate(v: IncomingIncident["published_at"]): Timestamp | null {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(v);
  if (Number.isNaN(d.getTime())) return null;
  return Timestamp.fromDate(d);
}

export async function POST(req: NextRequest) {
  const secret = process.env.SYNC_API_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Server misconfigured: SYNC_API_SECRET is not set" },
      { status: 500 },
    );
  }

  const auth = req.headers.get("authorization") ?? "";
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be an array of incidents" },
      { status: 400 },
    );
  }

  const items = body as IncomingIncident[];

  let db;
  try {
    db = getAdminDb();
  } catch (e) {
    return NextResponse.json(
      {
        error: "Firebase Admin initialization failed",
        detail: e instanceof Error ? e.message : String(e),
      },
      { status: 500 },
    );
  }

  const col = db.collection(COLLECTION);

  let upserted = 0;
  const skipped: { index: number; reason: string }[] = [];

  for (let start = 0; start < items.length; start += BATCH_LIMIT) {
    const batch = db.batch();
    const chunk = items.slice(start, start + BATCH_LIMIT);

    chunk.forEach((item, i) => {
      const index = start + i;
      const key = (item.id ?? item.corporate_id ?? "").toString().trim();
      if (!key) {
        skipped.push({ index, reason: "missing id / corporate_id" });
        return;
      }

      const location = normalizeLocation(item.location);
      const published_at = normalizeDate(item.published_at);

      const payload: Record<string, unknown> = {
        company_name: item.company_name ?? "",
        corporate_id: item.corporate_id ?? "",
        address_raw: item.address_raw ?? "",
        category: item.category ?? "",
        violation_type: item.violation_type ?? "",
        description: item.description ?? "",
        source_url: item.source_url ?? "",
        updated_at: Timestamp.now(),
      };
      if (location) payload.location = location;
      if (published_at) payload.published_at = published_at;

      batch.set(col.doc(key), payload, { merge: true });
      upserted++;
    });

    try {
      await batch.commit();
    } catch (e) {
      return NextResponse.json(
        {
          error: "Firestore batch commit failed",
          detail: e instanceof Error ? e.message : String(e),
          upserted,
        },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({ ok: true, upserted, skipped });
}
