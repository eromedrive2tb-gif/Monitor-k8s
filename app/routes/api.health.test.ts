import { json } from "@remix-run/node";
import { testS3Connection, getS3Config } from "~/services/s3.server";
import { testRabbitMQConnection, getRabbitMQConfig } from "~/services/rabbitmq.server";

export async function action() {
  try {
    const s3Status = await testS3Connection();
    const rabbitmqStatus = await testRabbitMQConnection();
    const s3Config = getS3Config();
    const rabbitmqConfig = getRabbitMQConfig();

    const result = {
      s3: {
        status: s3Status ? "connected" : "disconnected",
        bucket: s3Config.bucket,
        tested_at: new Date().toISOString(),
      },
      rabbitmq: {
        status: rabbitmqStatus ? "connected" : "disconnected",
        queue: rabbitmqConfig.queue,
        tested_at: new Date().toISOString(),
      },
      overall: s3Status && rabbitmqStatus ? "healthy" : "degraded",
    };

    console.log(`Manual connection test completed: ${result.overall}`);
    return json(result);
  } catch (error) {
    console.error("Manual connection test failed:", error);
    return json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
