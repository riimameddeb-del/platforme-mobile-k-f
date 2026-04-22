import { QueryInterface } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';

export async function up(queryInterface: QueryInterface): Promise<void> {
  // Find Alice's creator profile
  const [profiles] = await queryInterface.sequelize.query(
    `SELECT id FROM "CreatorProfiles" WHERE slug = 'alice' LIMIT 1`
  );
  const aliceProfile = (profiles as Array<{ id: string }>)[0];
  if (!aliceProfile) throw new Error('Alice creator profile not found. Run sample-creators seeder first.');

  await queryInterface.bulkInsert('Products', [
    {
      id: uuidv4(),
      creatorId: aliceProfile.id,
      title: 'Digital Art Pack',
      description: 'A collection of high-quality digital art assets',
      price: 9.99,
      currency: 'EUR',
      type: 'digital',
      fileS3Keys: JSON.stringify([]),
      available: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      creatorId: aliceProfile.id,
      title: 'Exclusive Wallpapers',
      description: 'Exclusive wallpapers for your devices',
      price: 4.99,
      currency: 'EUR',
      type: 'digital',
      fileS3Keys: JSON.stringify([]),
      available: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      creatorId: aliceProfile.id,
      title: 'Signed Print',
      description: 'A signed physical print of original artwork',
      price: 24.99,
      currency: 'EUR',
      type: 'physical',
      fileS3Keys: JSON.stringify([]),
      stock: 50,
      available: true,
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
    await queryInterface.bulkDelete('Products', { creatorId: aliceProfile.id } as any);
  }
}
