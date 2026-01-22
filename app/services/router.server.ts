import { router, publicProcedure } from "./trpc.server";
import { testS3Connection, getS3Config } from "./s3.server";
import { testRabbitMQConnection, getRabbitMQConfig, getQueueMessageCount } from "./rabbitmq.server";
import { runCurationScan } from "./curation.server";
import { getDb } from "./db.server";

export const appRouter = router({
  // Health Queries & Mutations
  getHealth: publicProcedure.query(async () => {
    const s3Status = await testS3Connection();
    const rabbitmqStatus = await testRabbitMQConnection();
    const s3Config = getS3Config();
    const rabbitmqConfig = getRabbitMQConfig();

    return {
      s3: {
        status: s3Status ? "connected" : "disconnected",
        bucket: s3Config.bucket,
      },
      rabbitmq: {
        status: rabbitmqStatus ? "connected" : "disconnected",
        queue: rabbitmqConfig.queue,
      },
      overall: s3Status && rabbitmqStatus ? "healthy" : "degraded",
    };
  }),

  testConnections: publicProcedure.mutation(async () => {
    const s3Status = await testS3Connection();
    const rabbitmqStatus = await testRabbitMQConnection();
    const s3Config = getS3Config();
    const rabbitmqConfig = getRabbitMQConfig();

    return {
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
  }),

  // Scan Queries & Mutations
  startScan: publicProcedure.mutation(async () => {
    return await runCurationScan();
  }),

  getScanHistory: publicProcedure.query(async () => {
    const db = await getDb();
    const history = await db
      .collection("scan_history")
      .find({})
      .sort({ timestamp: -1 })
      .limit(10)
      .project({ _id: 0 })
      .toArray();

    return history;
  }),

  // Queue Stats
  getQueueStats: publicProcedure.query(async () => {
    const messageCount = await getQueueMessageCount();
    const config = getRabbitMQConfig();

    return {
      queue_name: config.queue,
      message_count: messageCount,
      timestamp: new Date().toISOString(),
    };
  }),
});

export type AppRouter = typeof appRouter;
