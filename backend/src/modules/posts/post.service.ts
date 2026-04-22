import { v4 as uuidv4 } from 'uuid';
import { PostModel } from '../../models/Post';
import { SubscriptionModel } from '../../models/Subscription';
import { SubscriptionTierModel } from '../../models/SubscriptionTier';
import { CreatorProfileModel } from '../../models/CreatorProfile';
import { getChannel } from '../../config/rabbitmq';

function throwBusiness(message: string, statusCode: number, code: string): never {
  const err: any = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  throw err;
}

export async function create(creatorUserId: string, dto: {
  title: string;
  body: string;
  mediaS3Keys?: string[];
  visibility: 'public' | 'supporters_only' | 'tier';
  requiredTierId?: string;
  scheduledAt?: string;
}) {
  const profile = await CreatorProfileModel.findOne({ where: { userId: creatorUserId } });
  if (!profile) throwBusiness('Creator profile not found', 404, 'NOT_FOUND');

  const isScheduled = !!dto.scheduledAt;
  const status = isScheduled ? 'scheduled' : 'published';
  const publishedAt = isScheduled ? undefined : new Date();

  const post = await PostModel.create({
    id: uuidv4(),
    creatorId: profile.id,
    title: dto.title,
    body: dto.body,
    mediaS3Keys: dto.mediaS3Keys ?? [],
    visibility: dto.visibility,
    requiredTierId: dto.requiredTierId,
    status,
    scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
    publishedAt,
  });

  if (!isScheduled) {
    const channel = getChannel();
    channel.sendToQueue('post.published', Buffer.from(JSON.stringify({
      postId: post.id,
      creatorProfileId: profile.id,
      title: dto.title,
    })), { persistent: true });
  }

  return post;
}

export async function getContent(postId: string, requestingUserId?: string) {
  const post = await PostModel.findByPk(postId);
  if (!post || post.status !== 'published') throwBusiness('Post not found', 404, 'NOT_FOUND');

  if (post.visibility === 'public') return post;

  if (!requestingUserId) {
    throwBusiness('Subscription required to view this post', 403, 'SUBSCRIPTION_REQUIRED');
  }

  if (post.visibility === 'supporters_only') {
    const profile = await CreatorProfileModel.findByPk(post.creatorId);
    if (!profile) throwBusiness('Creator not found', 404, 'NOT_FOUND');

    const tiers = await SubscriptionTierModel.findAll({ where: { creatorId: profile.id } });
    const tierIds = tiers.map(t => t.id);
    const sub = await SubscriptionModel.findOne({
      where: { supporterId: requestingUserId, status: 'active', tierId: tierIds },
    });
    if (!sub) throwBusiness('Active subscription required', 403, 'SUBSCRIPTION_REQUIRED');
    return post;
  }

  if (post.visibility === 'tier' && post.requiredTierId) {
    const requiredTier = await SubscriptionTierModel.findByPk(post.requiredTierId);
    if (!requiredTier) throwBusiness('Required tier not found', 404, 'NOT_FOUND');

    const profile = await CreatorProfileModel.findByPk(post.creatorId);
    if (!profile) throwBusiness('Creator not found', 404, 'NOT_FOUND');

    const eligibleTiers = await SubscriptionTierModel.findAll({
      where: { creatorId: profile.id },
    });
    const eligibleTierIds = eligibleTiers
      .filter(t => t.sortOrder >= requiredTier.sortOrder)
      .map(t => t.id);

    const sub = await SubscriptionModel.findOne({
      where: { supporterId: requestingUserId, status: 'active', tierId: eligibleTierIds },
    });
    if (!sub) throwBusiness('Higher tier subscription required', 403, 'TIER_REQUIRED');
    return post;
  }

  return post;
}

export async function listForCreator(creatorProfileIdOrSlug: string, requestingUserId?: string) {
  // Accept either a UUID (profile ID) or a slug
  let profileId = creatorProfileIdOrSlug;
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(creatorProfileIdOrSlug);
  if (!isUuid) {
    // It's a slug — resolve to profile ID
    const profile = await CreatorProfileModel.findOne({ where: { slug: creatorProfileIdOrSlug } });
    if (!profile) return [];
    profileId = profile.id;
  }

  const posts = await PostModel.findAll({
    where: { creatorId: profileId, status: 'published' },
    order: [['publishedAt', 'DESC']],
  });

  const result = [];
  for (const post of posts) {
    try {
      await getContent(post.id, requestingUserId);
      result.push(post);
    } catch {
      result.push({ ...post.toJSON(), body: null, locked: true });
    }
  }
  return result;
}

export async function update(postId: string, creatorUserId: string, dto: Partial<{
  title: string;
  body: string;
  mediaS3Keys: string[];
  visibility: 'public' | 'supporters_only' | 'tier';
  requiredTierId: string;
  scheduledAt: Date;
}>) {
  const profile = await CreatorProfileModel.findOne({ where: { userId: creatorUserId } });
  if (!profile) throwBusiness('Creator profile not found', 404, 'NOT_FOUND');

  const post = await PostModel.findOne({ where: { id: postId, creatorId: profile.id } });
  if (!post) throwBusiness('Post not found or access denied', 404, 'NOT_FOUND');

  await post.update(dto);
  return post;
}

export async function deletePost(postId: string, creatorUserId: string) {
  const profile = await CreatorProfileModel.findOne({ where: { userId: creatorUserId } });
  if (!profile) throwBusiness('Creator profile not found', 404, 'NOT_FOUND');

  const post = await PostModel.findOne({ where: { id: postId, creatorId: profile.id } });
  if (!post) throwBusiness('Post not found or access denied', 404, 'NOT_FOUND');

  await post.destroy();
}

export async function publishScheduled(): Promise<number> {
  const now = new Date();
  const posts = await PostModel.findAll({
    where: { status: 'scheduled' },
  });

  const due = posts.filter(p => p.scheduledAt && p.scheduledAt <= now);
  const channel = getChannel();

  for (const post of due) {
    await post.update({ status: 'published', publishedAt: now });
    channel.sendToQueue('post.published', Buffer.from(JSON.stringify({
      postId: post.id,
      creatorProfileId: post.creatorId,
      title: post.title,
    })), { persistent: true });
  }

  return due.length;
}
