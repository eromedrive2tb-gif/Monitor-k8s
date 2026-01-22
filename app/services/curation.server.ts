import { listAllObjects } from "./s3.server";
import {
  connect,
  disconnect,
  publishMessage,
} from "./rabbitmq.server";
import { isValidFile, formatMessage } from "./filter.server";

export interface CurationStats {
  total_scanned: number;
  images_sent: number;
  files_ignored: number;
  ignored_reasons: {
    directory: number;
    contains_banner: number;
    invalid_extension: number;
  };
  errors: number;
  status: "idle" | "running" | "completed" | "error";
  error_message?: string;
}

export async function runCurationScan(): Promise<CurationStats> {
  const stats: CurationStats = {
    total_scanned: 0,
    images_sent: 0,
    files_ignored: 0,
    ignored_reasons: {
      directory: 0,
      contains_banner: 0,
      invalid_extension: 0,
    },
    errors: 0,
    status: "idle",
  };

  try {
    console.log("Starting curation scan...");
    stats.status = "running";

    // Connect to RabbitMQ
    await connect();

    // List all objects from S3
    const objects = await listAllObjects();
    stats.total_scanned = objects.length;

    // Process each object
    for (const obj of objects) {
      const { isValid, reason } = isValidFile(obj);

      if (isValid) {
        // Format and publish message
        const message = formatMessage(obj);
        const success = await publishMessage(message);

        if (success) {
          stats.images_sent += 1;
        } else {
          stats.errors += 1;
        }
      } else {
        stats.files_ignored += 1;
        if (reason === "directory") {
          stats.ignored_reasons.directory += 1;
        } else if (reason === "contains_banner") {
          stats.ignored_reasons.contains_banner += 1;
        } else if (reason === "invalid_extension") {
          stats.ignored_reasons.invalid_extension += 1;
        }
      }
    }

    // Disconnect from RabbitMQ
    await disconnect();

    stats.status = "completed";
    console.log(
      `Curation scan completed. Sent: ${stats.images_sent}, Ignored: ${stats.files_ignored}`
    );
  } catch (error) {
    stats.status = "error";
    stats.error_message = error instanceof Error ? error.message : String(error);
    console.error("Curation scan failed:", error);
  }

  return stats;
}
