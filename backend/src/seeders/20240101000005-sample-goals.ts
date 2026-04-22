import { QueryInterface } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';

export async function up(queryInterface: QueryInterface): Promise<void> {
  const [profiles] = await queryInterface.sequelize.query(
    `SELECT id FROM "CreatorProfiles" WHERE slug = 'alice' LIMIT 1`
  );
  const aliceProfile = (profiles as Array<{ id: string }>)[0];
  if (!aliceProfile) throw new Error('Alice creator profile not found. Run sample-creators seeder first.');

  await queryInterface.bulkInsert('FinancingGoals', [
    {
      id: uuidv4(),
      creatorId: aliceProfile.id,
      title: 'New Drawing Tablet',
      description: 'Help me get a new drawing tablet to create better art!',
      targetAmount: 500.00,
      currentAmount: 125.00,
      currency: 'EUR',
      active: true,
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
    await queryInterface.bulkDelete('FinancingGoals', { creatorId: aliceProfile.id } as any);
  }
}
