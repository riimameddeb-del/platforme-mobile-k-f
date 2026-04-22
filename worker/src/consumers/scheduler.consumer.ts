import cron from 'node-cron';
import { PostModel } from '../models/Post';
import { getChannel } from '../config/rabbitmq';

export function startScheduler(): void {
  // Every minute: publish scheduled posts
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const posts = await PostModel.findAll({ where: { status: 'scheduled' } });
      const due = posts.filter(p => p.scheduledAt && p.scheduledAt <= now);

      const channel = getChannel();
      for (const post of due) {
        await post.update({ status: 'published', publishedAt: now });
        channel.sendToQueue('post.published', Buffer.from(JSON.stringify({
          postId: post.id,
          creatorProfileId: post.creatorId,
          title: post.title,
        })), { persistent: true });
        console.log(`Published scheduled post: ${post.id}`);
      }
    } catch (err) {
      console.error('Scheduler error:', err);
    }
  });

  // Every day at midnight: enqueue cleanup job
  cron.schedule('0 0 * * *', () => {
    try {
      const channel = getChannel();
      channel.sendToQueue('cleanup.notifications', Buffer.from(JSON.stringify({ task: 'cleanup' })), { persistent: true });
      console.log('Cleanup job enqueued');
    } catch (err) {
      console.error('Cleanup enqueue error:', err);
    }
  });

  console.log('Scheduler started');
}
