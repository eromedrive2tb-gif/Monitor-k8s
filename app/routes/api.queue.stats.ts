import { json } from "@remix-run/node";
import { getQueueMessageCount, disconnect, getRabbitMQConfig } from "~/services/rabbitmq.server";

export async function loader() {
  try {
    const messageCount = await getQueueMessageCount();
    await disconnect();
    const config = getRabbitMQConfig();

    return json({
      queue_name: config.queue,
      message_count: messageCount,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Failed to get queue stats:", error);
    return json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
