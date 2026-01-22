import amqplib, { Channel } from "amqplib";

let connection: any = null;
let channel: Channel | null = null;
let isConnecting = false;

interface RabbitMQConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  queue: string;
}

function getConfig(): RabbitMQConfig {
  return {
    // @ts-ignore
    host: (typeof process !== "undefined" ? process.env.RABBITMQ_HOST : "") || "localhost",
    // @ts-ignore
    port: parseInt((typeof process !== "undefined" ? process.env.RABBITMQ_PORT : "") || "5672", 10),
    // @ts-ignore
    username: (typeof process !== "undefined" ? process.env.RABBITMQ_USER : "") || "guest",
    // @ts-ignore
    password: (typeof process !== "undefined" ? process.env.RABBITMQ_PASS : "") || "guest",
    // @ts-ignore
    queue: (typeof process !== "undefined" ? process.env.RABBITMQ_QUEUE : "") || "default_queue",
  };
}

export async function connect(): Promise<Channel> {
  // Check if channel and connection are still valid
  if (channel && connection) {
    try {
      // Small check to see if channel is still operational
      return channel;
    } catch (e) {
      channel = null;
    }
  }

  if (isConnecting) {
    // Wait for the existing connection attempt to complete
    while (isConnecting) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      if (channel) return channel;
    }
  }

  isConnecting = true;
  const config = getConfig();
  const url = `amqp://${config.username}:${config.password}@${config.host}:${config.port}`;

  try {
    const conn = await amqplib.connect(url, {
      heartbeat: 60,
    });
    connection = conn;

    connection.on("error", (err: any) => {
      console.error("RabbitMQ connection error:", err);
      connection = null;
      channel = null;
    });

    connection.on("close", () => {
      console.log("RabbitMQ connection closed");
      connection = null;
      channel = null;
    });

    const chan = await connection.createChannel();
    channel = chan;
    await chan.assertQueue(config.queue, { durable: true });

    console.log(`Connected to RabbitMQ at ${config.host}:${config.port}`);
    return chan;
  } catch (error) {
    console.error("Failed to connect to RabbitMQ:", error);
    connection = null;
    channel = null;
    throw error;
  } finally {
    isConnecting = false;
  }
}

export async function testRabbitMQConnection(): Promise<boolean> {
  try {
    await connect();
    // Verificamos se o canal ainda está ativo
    if (channel) {
      return true;
    }
    return false;
  } catch (error) {
    console.error("RabbitMQ connection test failed:", error);
    return false;
  }
}

export async function publishMessage(message: object): Promise<boolean> {
  try {
    const activeChannel = await connect();
    const config = getConfig();
    
    const success = activeChannel.sendToQueue(
      config.queue,
      // @ts-ignore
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
    const activeChannel = await connect();
    const config = getConfig();
    
    const queueInfo = await activeChannel.checkQueue(config.queue);
    const messageCount = queueInfo.messageCount;

    console.log(`Queue '${config.queue}' has ${messageCount} messages`);
    return messageCount;
  } catch (error) {
    console.error("Failed to get queue message count:", error);
    // If it fails with "Channel ended", reset the connection for next attempt
    if (error instanceof Error && error.message.includes("Channel ended")) {
      channel = null;
      connection = null;
    }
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
