import amqplib, { Channel, ChannelModel } from 'amqplib';

let connection: ChannelModel;
let channel: Channel;

export async function connectRabbitMQ() {
  connection = await amqplib.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
  channel = await connection.createChannel();
  await channel.prefetch(10);

  // Assert all queues with DLX
  await channel.assertExchange('dlx', 'direct', { durable: true });
  await channel.assertQueue('notifications.dlq', { durable: true });
  await channel.bindQueue('notifications.dlq', 'dlx', 'notifications');

  await channel.assertQueue('notifications', {
    durable: true,
    arguments: { 'x-dead-letter-exchange': 'dlx', 'x-dead-letter-routing-key': 'notifications' },
  });
  await channel.assertQueue('post.published', { durable: true });
  await channel.assertQueue('cleanup.notifications', { durable: true });

  console.log('Worker RabbitMQ connected');
  return channel;
}

export function getChannel(): Channel {
  if (!channel) throw new Error('RabbitMQ channel not initialized');
  return channel;
}
