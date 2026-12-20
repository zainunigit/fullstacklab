import 'reflect-metadata';
import 'dotenv/config';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { Role } from '../common/enums/role.enum';
import { UserEntity } from './entities/user.entity';
import { ProductEntity } from './entities/product.entity';
import { ReviewEntity } from './entities/review.entity';
import { databaseOptions } from './database.config';

const DEFAULT_PRODUCTS = [
  { name: 'Aero Runner', category: 'Running', description: 'Lightweight running shoes with breathable comfort.', price: 79.99 },
  { name: 'Mountain Trek', category: 'Outdoor', description: 'Durable outdoor shoes built for your adventures.', price: 109.99 },
  { name: 'Classic Oxford', category: 'Formal', description: 'Elegant leather-inspired shoes for formal occasions.', price: 89.99 },
  { name: 'Urban Street', category: 'Casual', description: 'Modern everyday sneakers made for city life.', price: 69.99 },
  { name: 'Velocity Pro', category: 'Sports', description: 'Performance shoes designed for speed and training.', price: 119.99 },
  { name: 'Urban Boots', category: 'Boots', description: 'Stylish boots combining durability and comfort.', price: 129.99 },
  { name: 'Cloud Walk', category: 'Lifestyle', description: 'Soft and comfortable shoes for everyday walking.', price: 74.99 },
  { name: 'Elite Runner', category: 'Premium', description: 'Premium performance sneakers for serious runners.', price: 149.99 },
];

const DEFAULT_REVIEWS = [
  { customerName: 'Ahmed Khan', rating: 5, comment: 'The Aero Runner shoes are extremely comfortable. They are perfect for my daily runs.' },
  { customerName: 'Sarah Ali', rating: 5, comment: 'Great quality and the shoes look even better in person. Very happy with my purchase.' },
  { customerName: 'Usman Raza', rating: 5, comment: 'Fast delivery and excellent quality. The Classic Oxford shoes are perfect.' },
];

/** Idempotent demo seed data; never overwrites existing user passwords or orders. */
export async function seedDemoData(db: DataSource): Promise<void> {
  const users = db.getRepository(UserEntity);
  const products = db.getRepository(ProductEntity);
  const reviews = db.getRepository(ReviewEntity);

  async function ensureUser(
    fullName: string,
    email: string,
    password: string,
    role: Role,
  ): Promise<UserEntity> {
    let user = await users.findOneBy({ email });
    if (user) {
      if (user.role !== role) {
        throw new Error(
          `Demo email ${email} exists with incorrect role; refusing to overwrite it`,
        );
      }
      return user;
    }
    user = users.create({
      fullName,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role,
    });
    return users.save(user);
  }

  const admin = await ensureUser(
    'SoleStep Admin',
    'admin@solestep.com',
    process.env.DEMO_ADMIN_PASSWORD ?? 'Admin@123',
    Role.Admin,
  );
  const customer = await ensureUser(
    'Demo Customer',
    'customer@solestep.com',
    process.env.DEMO_CUSTOMER_PASSWORD ?? 'Customer@123',
    Role.Customer,
  );

  for (const item of DEFAULT_PRODUCTS) {
    const existing = await products.findOneBy({ name: item.name });
    if (!existing) {
      await products.save(products.create(item));
    }
  }

  for (const rev of DEFAULT_REVIEWS) {
    const existing = await reviews.findOneBy({
      customerName: rev.customerName,
      comment: rev.comment,
    });
    if (!existing) {
      await reviews.save(
        reviews.create({
          userId: customer.id,
          ...rev,
        }),
      );
    }
  }

  console.log(
    `Seed complete. Admin/Customer IDs: ${admin.id} / ${customer.id}`,
  );
}

if (require.main === module) {
  const db = new DataSource(databaseOptions);
  db.initialize()
    .then(async () => {
      await seedDemoData(db);
    })
    .catch(err => {
      console.error('Seed failed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      if (db.isInitialized) await db.destroy();
    });
}