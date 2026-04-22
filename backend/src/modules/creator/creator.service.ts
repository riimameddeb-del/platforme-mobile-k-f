import { v4 as uuidv4 } from 'uuid';
import { CreatorProfileModel } from '../../models/CreatorProfile';
import { UserModel } from '../../models/User';
import { FinancingGoalModel } from '../../models/FinancingGoal';
import { SubscriptionTierModel } from '../../models/SubscriptionTier';
import { fileService } from '../files/file.service';
import { UpdateProfileDto } from './creator.types';
import { Op } from 'sequelize';

export async function getBySlug(slug: string, requestingUserId?: string) {
  const profile = await CreatorProfileModel.findOne({
    where: { slug },
    include: [{ model: UserModel, as: 'user', attributes: ['id', 'email', 'locale'] }],
  });

  if (!profile) {
    const err: any = new Error('Creator not found');
    err.statusCode = 404;
    err.code = 'NOT_FOUND';
    throw err;
  }

  if (profile.isPrivate && !requestingUserId) {
    const err: any = new Error('This profile is private');
    err.statusCode = 403;
    err.code = 'PROFILE_PRIVATE';
    throw err;
  }

  const [goals, tiers] = await Promise.all([
    FinancingGoalModel.findAll({ where: { creatorId: profile.id, active: true } }),
    SubscriptionTierModel.findAll({ where: { creatorId: profile.id }, order: [['sortOrder', 'ASC']] }),
  ]);

  // Generate signed URLs for avatar and banner
  let avatarUrl: string | null = null;
  let bannerUrl: string | null = null;
  if (profile.avatarS3Key) avatarUrl = await fileService.getSignedUrl(profile.avatarS3Key);
  if (profile.bannerS3Key) bannerUrl = await fileService.getSignedUrl(profile.bannerS3Key);

  return { ...profile.toJSON(), avatarUrl, bannerUrl, goals, tiers };
}

export async function updateProfile(creatorProfileId: string, dto: UpdateProfileDto) {
  const profile = await CreatorProfileModel.findByPk(creatorProfileId);
  if (!profile) {
    const err: any = new Error('Profile not found');
    err.statusCode = 404;
    throw err;
  }
  await profile.update(dto);
  return profile;
}

export async function uploadAvatar(creatorProfileId: string, file: Express.Multer.File) {
  const profile = await CreatorProfileModel.findByPk(creatorProfileId);
  if (!profile) {
    const err: any = new Error('Profile not found');
    err.statusCode = 404;
    throw err;
  }

  const key = await fileService.upload(file, `avatars/${creatorProfileId}`);
  await profile.update({ avatarS3Key: key });
  const signedUrl = await fileService.getSignedUrl(key);
  return { key, signedUrl };
}

export async function uploadBanner(creatorProfileId: string, file: Express.Multer.File) {
  const profile = await CreatorProfileModel.findByPk(creatorProfileId);
  if (!profile) {
    const err: any = new Error('Profile not found');
    err.statusCode = 404;
    throw err;
  }

  const key = await fileService.upload(file, `banners/${creatorProfileId}`);
  await profile.update({ bannerS3Key: key });
  const signedUrl = await fileService.getSignedUrl(key);
  return { key, signedUrl };
}

export async function createGoal(creatorProfileId: string, dto: {
  title: string; description?: string; targetAmount: number; currency: string; deadline?: string;
}) {
  const goal = await FinancingGoalModel.create({
    id: uuidv4(),
    creatorId: creatorProfileId,
    title: dto.title,
    description: dto.description,
    targetAmount: dto.targetAmount,
    currentAmount: 0,
    currency: dto.currency as any,
    active: true,
    deadline: dto.deadline ? new Date(dto.deadline) : undefined,
  });
  return goal;
}

export async function searchCreators(query: string, page: number, limit: number) {
  const offset = (page - 1) * limit;
  const where: any = { isPrivate: false };
  if (query) {
    where[Op.or] = [
      { displayName: { [Op.iLike]: `%${query}%` } },
      { bio: { [Op.iLike]: `%${query}%` } },
      { slug: { [Op.iLike]: `%${query}%` } },
    ];
  }

  const { count, rows } = await CreatorProfileModel.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
  });

  return { creators: rows, total: count, page, limit, pages: Math.ceil(count / limit) };
}

export async function getCreatorProfileByUserId(userId: string) {
  return CreatorProfileModel.findOne({ where: { userId } });
}

export async function getGoalsBySlug(slug: string) {
  const profile = await CreatorProfileModel.findOne({ where: { slug } });
  if (!profile) {
    const err: any = new Error('Creator not found');
    err.statusCode = 404;
    throw err;
  }
  const goals = await FinancingGoalModel.findAll({
    where: { creatorId: profile.id, active: true },
    order: [['createdAt', 'ASC']],
  });
  return goals;
}

export async function generateSitemap(): Promise<string> {
  const profiles = await CreatorProfileModel.findAll({ where: { isPrivate: false }, attributes: ['slug', 'updatedAt'] });
  const baseUrl = process.env.FRONTEND_ORIGIN || 'https://kofi.local';
  const urls = profiles.map(p => `
  <url>
    <loc>${baseUrl}/${p.slug}</loc>
    <lastmod>${p.updatedAt.toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
}
