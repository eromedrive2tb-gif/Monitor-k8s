import { json } from "@remix-run/node";
import { getDb } from "~/services/db.server";

export async function loader() {
  try {
    const db = await getDb();
    const history = await db
      .collection("scan_history")
      .find({})
      .sort({ timestamp: -1 })
      .limit(10)
      .project({ _id: 0 })
      .toArray();

    return json(history);
  } catch (error) {
    console.error("Failed to get scan history:", error);
    return json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
