import { QueryInterface } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';

export async function up(queryInterface: QueryInterface): Promise<void> {
  const [profiles] = await queryInterface.sequelize.query(
    `SELECT id FROM "CreatorProfiles" WHERE slug = 'alice' LIMIT 1`
  );
  const aliceProfile = (profiles as Array<{ id: string }>)[0];
  if (!aliceProfile) throw new Error('Alice creator profile not found. Run sample-creators seeder first.');

  await queryInterface.bulkInsert('SubscriptionTiers', [
    {
      id: uuidv4(),
      creatorId: aliceProfile.id,
      name: 'Fan',
      description: 'Basic supporter tier',
      monthlyPrice: 3.00,
      currency: 'EUR',
      benefits: JSON.stringify(['Early access to posts', 'Discord role']),
      sortOrder: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      creatorId: aliceProfile.id,
      name: 'Superfan',
      description: 'Premium supporter tier',
      monthlyPrice: 9.00,
      currency: 'EUR',
      benefits: JSON.stringify(['All Fan benefits', 'Monthly wallpaper pack', 'Name in credits']),
      sortOrder: 2,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  const [profiles] = await queryInterface.sequelize.query(
    `SELECT id FROM "CreatorProfiles" WHERE slug = 'alice' LIMIT 1`
  );
  const aliceProfile = (profiles as Array<{ id: string }>)[0];
  if (aliceProfile) {
    await queryInterface.bulkDelete('SubscriptionTiers', { creatorId: aliceProfile.id } as any);
  }
}
