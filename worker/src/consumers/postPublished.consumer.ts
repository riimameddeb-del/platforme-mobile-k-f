import { Channel, ConsumeMessage } from 'amqplib';
import { SubscriptionModel } from '../models/Subscription';
import { SubscriptionTierModel } from '../models/SubscriptionTier';

export async function startPostPublishedConsumer(channel: Channel): Promise<void> {
  console.log('Post published consumer started');

  channel.consume('post.published', async (msg: ConsumeMessage | null) => {
    if (!msg) return;

    try {
      const { postId, creatorProfileId, title } = JSON.parse(msg.content.toString());

      // Get all tiers for this creator
      const tiers = await SubscriptionTierModel.findAll({ where: { creatorId: creatorProfileId } });
      const tierIds = tiers.map(t => t.id);

      // Get all active subscribers
      const subscriptions = await SubscriptionModel.findAll({
        where: { tierId: tierIds, status: 'active' },
      });

      // Batch-enqueue individual notifications
      for (const sub of subscriptions) {
        channel.sendToQueue('notifications', Buffer.from(JSON.stringify({
          userId: sub.supporterId,
          type: 'post',
          title: 'New post published',
          body: `A creator you follow published: "${title}"`,
          metadata: { postId, creatorProfileId },
        })), { persistent: true });
      }

      channel.ack(msg);
    } catch (err) {
      console.error('Post published consumer error:', err);
      channel.nack(msg, false, false);
    }
  });
}
