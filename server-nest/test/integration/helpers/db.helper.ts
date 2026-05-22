import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.test' });

const databaseUrl = process.env.DATABASE_URL!;
if (!databaseUrl) throw new Error('DATABASE_URL is not defined');

const pool = new Pool({ connectionString: databaseUrl });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function clearDatabase() {
  await prisma.$transaction([
    prisma.bookedSeat.deleteMany(),
    prisma.booking.deleteMany(),
    prisma.ticketPrice.deleteMany(),
    prisma.session.deleteMany(),
    prisma.review.deleteMany(),
    prisma.movie.deleteMany(),
    prisma.user.deleteMany(),
    prisma.hall.deleteMany(),
    prisma.log.deleteMany(),
  ]);
}

export async function seedTestData() {
  await prisma.hall.upsert({
    where: { id: 'small' },
    update: {},
    create: { id: 'small', name: 'Малый зал', capacity: 50 },
  });
  await prisma.hall.upsert({
    where: { id: 'large' },
    update: {},
    create: { id: 'large', name: 'Большой зал', capacity: 88 },
  });

  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: {},
    create: {
      email: 'admin@test.com',
      password: adminPassword,
      name: 'Admin Test',
      isAdmin: true,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@test.com' },
    update: {},
    create: {
      email: 'user@test.com',
      password: userPassword,
      name: 'User Test',
      isAdmin: false,
    },
  });

  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - 6);
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + 6);

  let movie = await prisma.movie.findFirst({ where: { title: 'Test Movie' } });
  if (movie) {
    movie = await prisma.movie.update({
      where: { id: movie.id },
      data: { startDate, endDate },
    });
  } else {
    movie = await prisma.movie.create({
      data: {
        title: 'Test Movie',
        description: 'For testing',
        genre: 'action',
        duration: 120,
        startDate,
        endDate,
        actors: 'Test Actor 1, Test Actor 2',
        imageUrl: 'https://example.com/image.jpg',
      },
    });
  }

  const startTime = new Date();
  startTime.setDate(startTime.getDate() + 30);
  startTime.setHours(18, 0, 0, 0);
  const endTime = new Date(startTime.getTime() + 120 * 60000);

  const session = await prisma.session.create({
    data: {
      movieId: movie.id,
      hallId: 'large',
      startTime,
      endTime,
      ticketPrices: {
        createMany: {
          data: [
            { seatType: 'standard', price: 12 },
            { seatType: 'premium', price: 15 },
          ],
        },
      },
    },
  });

  return { admin, user, movie, session };
}

export async function disconnect() {
  await prisma.$disconnect();
}