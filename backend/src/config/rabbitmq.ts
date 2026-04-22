import amqplib, { Channel, ChannelModel } from 'amqplib';

let connection: ChannelModel;
let channel: Channel;

const RETRY_INTERVAL_MS = 5000;
const MAX_RETRIES = 12; // 12 × 5s = 60s max wait

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function connectRabbitMQ(): Promise<Channel> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      connection = await amqplib.connect(process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672');
      channel = await connection.createChannel();

      await channel.assertQueue('notifications', {
        durable: true,
        arguments: { 'x-dead-letter-exchange': 'dlx' },
      });
      await channel.assertQueue('post.published', { durable: true });
      await channel.assertQueue('cleanup.notifications', { durable: true });
      await channel.assertExchange('dlx', 'direct', { durable: true });

      // Reconnect automatically if the connection drops
      connection.on('error', (err) => {
        console.error('RabbitMQ connection error:', err.message);
      });
      connection.on('close', () => {
        console.warn('RabbitMQ connection closed — reconnecting in 5s…');
        setTimeout(() => connectRabbitMQ().catch(console.error), RETRY_INTERVAL_MS);
      });

      console.log(`RabbitMQ connected (attempt ${attempt})`);
      return channel;
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`RabbitMQ not ready (attempt ${attempt}/${MAX_RETRIES}): ${msg}`);

      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_INTERVAL_MS);
      }
    }
  }

  throw new Error(
    `Failed to connect to RabbitMQ after ${MAX_RETRIES} attempts: ${
      lastError instanceof Error ? lastError.message : String(lastError)
    }`,
  );
}

export function getChannel(): Channel {
  if (!channel) throw new Error('RabbitMQ channel not initialized');
  return channel;
}
