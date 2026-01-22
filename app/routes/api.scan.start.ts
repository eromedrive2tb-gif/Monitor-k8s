import { json } from "@remix-run/node";
import { runCurationScan } from "~/services/curation.server";
import { getDb } from "~/services/db.server";

export async function action() {
  try {
    const stats = await runCurationScan();

    // Save scan results to MongoDB
    const db = await getDb();
    const scanRecord = {
      timestamp: new Date().toISOString(),
      stats: stats,
    };
    await db.collection("scan_history").insertOne(scanRecord);

    return json(stats);
  } catch (error) {
    console.error("Scan failed:", error);
    return json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
