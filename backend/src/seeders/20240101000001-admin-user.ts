import { QueryInterface } from 'sequelize';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

export async function up(queryInterface: QueryInterface): Promise<void> {
  const passwordHash = await bcrypt.hash('Admin1234!', 12);
  await queryInterface.bulkInsert('Users', [
    {
      id: uuidv4(),
      email: 'admin@kofi.local',
      passwordHash,
      role: 'admin',
      emailVerified: true,
      locale: 'en',
      notifEmail: true,
      notifPush: true,
      suspended: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.bulkDelete('Users', { email: 'admin@kofi.local' } as any);
}
