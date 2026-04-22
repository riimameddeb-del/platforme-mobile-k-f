import { Channel, ConsumeMessage } from 'amqplib';
import { Op } from 'sequelize';
import { NotificationModel } from '../models/Notification';

export async function startCleanupConsumer(channel: Channel): Promise<void> {
  console.log('Cleanup consumer started');

  channel.consume('cleanup.notifications', async (msg: ConsumeMessage | null) => {
    if (!msg) return;

    try {
      const cutoff = new Date();
      const deleted = await NotificationModel.destroy({
        where: { expiresAt: { [Op.lt]: cutoff } },
      });
      console.log(`Cleanup: deleted ${deleted} expired notifications`);
      channel.ack(msg);
    } catch (err) {
      console.error('Cleanup consumer error:', err);
      channel.nack(msg, false, false);
    }
  });
}
