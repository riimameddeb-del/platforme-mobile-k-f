import { QueryInterface } from 'sequelize';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

export async function up(queryInterface: QueryInterface): Promise<void> {
  const passwordHash = await bcrypt.hash('Creator1234!', 12);

  const aliceId = uuidv4();
  const bobId = uuidv4();

  await queryInterface.bulkInsert('Users', [
    {
      id: aliceId,
      email: 'alice@kofi.local',
      passwordHash,
      role: 'creator',
      emailVerified: true,
      locale: 'en',
      notifEmail: true,
      notifPush: true,
      suspended: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: bobId,
      email: 'bob@kofi.local',
      passwordHash,
      role: 'creator',
      emailVerified: true,
      locale: 'en',
      notifEmail: true,
      notifPush: true,
      suspended: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);

  await queryInterface.bulkInsert('CreatorProfiles', [
    {
      id: uuidv4(),
      userId: aliceId,
      slug: 'alice',
      displayName: 'Alice',
      bio: 'Digital artist and illustrator',
      socialLinks: JSON.stringify({}),
      isPrivate: false,
      commissionsEnabled: false,
      currency: 'EUR',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      userId: bobId,
      slug: 'bob',
      displayName: 'Bob',
      bio: 'Music producer and composer',
      socialLinks: JSON.stringify({}),
      isPrivate: false,
      commissionsEnabled: false,
      currency: 'USD',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.bulkDelete('CreatorProfiles', { slug: ['alice', 'bob'] } as any);
  await queryInterface.bulkDelete('Users', { email: ['alice@kofi.local', 'bob@kofi.local'] } as any);
}
