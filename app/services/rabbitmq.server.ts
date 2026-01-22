import amqplib, { Connection, Channel } from "amqplib";

let connection: Connection | null = null;
let channel: Channel | null = null;

interface RabbitMQConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  queue: string;
}

function getConfig(): RabbitMQConfig {
  return {
    host: process.env.RABBITMQ_HOST || "localhost",
    port: parseInt(process.env.RABBITMQ_PORT || "5672", 10),
    username: process.env.RABBITMQ_USER || "guest",
    password: process.env.RABBITMQ_PASS || "guest",
    queue: process.env.RABBITMQ_QUEUE || "default_queue",
  };
}

export async function connect(): Promise<void> {
  if (connection && channel) return;

  const config = getConfig();
  const url = `amqp://${config.username}:${config.password}@${config.host}:${config.port}`;

  try {
    connection = await amqplib.connect(url, {
      heartbeat: 60,
    });

    channel = await connection.createChannel();
    await channel.assertQueue(config.queue, { durable: true });

    console.log(`Connected to RabbitMQ at ${config.host}:${config.port}`);
  } catch (error) {
    console.error("Failed to connect to RabbitMQ:", error);
    throw error;
  }
}

export async function testRabbitMQConnection(): Promise<boolean> {
  try {
    await connect();
    await disconnect();
    return true;
  } catch (error) {
    console.error("RabbitMQ connection test failed:", error);
    return false;
  }
}

export async function publishMessage(message: object): Promise<boolean> {
  try {
    if (!channel) {
      await connect();
    }

    const config = getConfig();
    const success = channel!.sendToQueue(
      config.queue,
      Buffer.from(JSON.stringify(message)),
      { persistent: true }
    );

    return success;
  } catch (error) {
    console.error("Failed to publish message:", error);
    return false;
  }
}

export async function getQueueMessageCount(): Promise<number> {
  try {
    if (!channel) {
      await connect();
    }

    const config = getConfig();
    const queueInfo = await channel!.assertQueue(config.queue, { durable: true });
    const messageCount = queueInfo.messageCount;

    console.log(`Queue '${config.queue}' has ${messageCount} messages`);
    return messageCount;
  } catch (error) {
    console.error("Failed to get queue message count:", error);
    return 0;
  }
}

export async function disconnect(): Promise<void> {
  try {
    if (channel) {
      await channel.close();
      channel = null;
    }
    if (connection) {
      await connection.close();
      connection = null;
    }
    console.log("Disconnected from RabbitMQ");
  } catch (error) {
    console.error("Error disconnecting from RabbitMQ:", error);
  }
}

export function getRabbitMQConfig() {
  const config = getConfig();
  return {
    queue: config.queue,
  };
}
