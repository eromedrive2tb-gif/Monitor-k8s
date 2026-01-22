import { json } from "@remix-run/node";
import { testS3Connection, getS3Config } from "~/services/s3.server";
import { testRabbitMQConnection, getRabbitMQConfig } from "~/services/rabbitmq.server";

export async function loader() {
  const s3Status = await testS3Connection();
  const rabbitmqStatus = await testRabbitMQConnection();
  const s3Config = getS3Config();
  const rabbitmqConfig = getRabbitMQConfig();

  return json({
    s3: {
      status: s3Status ? "connected" : "disconnected",
      bucket: s3Config.bucket,
    },
    rabbitmq: {
      status: rabbitmqStatus ? "connected" : "disconnected",
      queue: rabbitmqConfig.queue,
    },
    overall: s3Status && rabbitmqStatus ? "healthy" : "degraded",
  });
}
