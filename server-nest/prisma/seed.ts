import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is not defined');
}

const pool = new Pool({ connectionString: databaseUrl });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.bookedSeat.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.ticketPrice.deleteMany();
  await prisma.session.deleteMany();
  await prisma.review.deleteMany();
  await prisma.movie.deleteMany();
  await prisma.user.deleteMany();
  await prisma.hall.deleteMany();
  await prisma.log.deleteMany();

  await prisma.hall.createMany({
    data: [
      { id: 'small', name: 'Малый зал', capacity: 50 },
      { id: 'large', name: 'Большой зал', capacity: 88 },
      { id: 'vip', name: 'VIP зал', capacity: 20 },
    ],
    skipDuplicates: true,
  });

  const adminPassword = await hash('admin123', 10);
  const userPassword = await hash('user123', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@cinema.ru',
      password: adminPassword,
      name: 'Главный Администратор',
      isAdmin: true,
    },
  });

  const regularUser = await prisma.user.create({
    data: {
      email: 'ivan@example.com',
      password: userPassword,
      name: 'Иван Петров',
      isAdmin: false,
    },
  });

  const movie1 = await prisma.movie.create({
    data: {
      title: 'Форсаж 1',
      description: 'Отличный боевик для просмотра с семьей.',
      genre: 'боевик',
      duration: 166,
      startDate: new Date('2026-05-01'),
      endDate: new Date('2026-06-15'),
      actors: 'Вин Дизель, Пол Уокер, Мишель Родригес',
      imageUrl: 'https://avatars.mds.yandex.net/get-kinopoisk-image/6201401/8277905e-aa09-465d-b0de-7c389a42f215/220x330',
    },
  });

  const movie2 = await prisma.movie.create({
    data: {
      title: 'Иллюзия обмана',
      description: 'Фильм о фокусах.',
      genre: 'фантастика',
      duration: 180,
      startDate: new Date('2026-05-10'),
      endDate: new Date('2026-06-20'),
      actors: 'Джесси Айзенберг, Марк Руффало, Вуди Харрельсон',
      imageUrl: 'https://kinogo.online/uploads/posts/2021-02/1614470181-1608177196.jpg',
    },
  });

  const now = new Date();
  const futureDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  futureDate.setHours(18, 0, 0, 0);

  const session1 = await prisma.session.create({
    data: {
      movieId: movie1.id,
      hallId: 'large',
      startTime: futureDate,
      endTime: new Date(futureDate.getTime() + 166 * 60 * 1000),
    },
  });

  const session2Date = new Date(futureDate.getTime() + 3 * 60 * 60 * 1000);
  const session2 = await prisma.session.create({
    data: {
      movieId: movie2.id,
      hallId: 'small',
      startTime: session2Date,
      endTime: new Date(session2Date.getTime() + 180 * 60 * 1000),
    },
  });

  await prisma.ticketPrice.createMany({
    data: [
      { sessionId: session1.id, seatType: 'standard', price: 12 },
      { sessionId: session1.id, seatType: 'premium', price: 15 },
      { sessionId: session1.id, seatType: 'luxury', price: 20 },
      { sessionId: session2.id, seatType: 'standard', price: 12 },
      { sessionId: session2.id, seatType: 'premium', price: 15 },
    ],
  });

  await prisma.booking.create({
    data: {
      userId: regularUser.id,
      sessionId: session1.id,
      status: 'active',
      totalPrice: 27,
      bookedSeats: {
        create: [
          { seatRow: 4, seatNumber: 5, seatType: 'standard', price: 12 },
          { seatRow: 4, seatNumber: 6, seatType: 'premium', price: 15 },
        ],
      },
    },
  });

  await prisma.review.create({
    data: {
      userId: regularUser.id,
      movieId: movie2.id,
      rating: 9,
      comment: 'Отличный фильм.',
    },
  });

}

main()
  .catch((e) => {
    console.error('Ошибка при заполнении:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });