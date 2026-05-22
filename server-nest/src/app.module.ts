import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { MoviesModule } from './movies/movies.module';
import { HallsModule } from './halls/halls.module';
import { SessionsModule } from './sessions/sessions.module';
import { BookingsModule } from './bookings/bookings.module';
import { ReviewsModule } from './reviews/reviews.module';
import { LoggerModule } from './logging/logging.module';
import { LoggerService } from './logging/logger.service';
import { LoggingInterceptor } from './logging/logging.interception';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    PrismaModule,
    LoggerModule,
    AuthModule,
    MoviesModule,
    HallsModule,
    SessionsModule,
    BookingsModule,
    ReviewsModule,
  ],
   providers: [LoggerService],
})
export class AppModule {}