import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ProductsModule } from './products/products.module';
import { ReviewsModule } from './reviews/reviews.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { CartModule } from './cart/cart.module';
import { OrdersModule } from './orders/orders.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RateLimitGuard } from './common/guards/rate-limit.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggerMiddleware } from './common/middleware/logger.middleware';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { AppValidationPipe } from './common/pipes/app-validation.pipe';
import { DatabaseModule } from './database/database.module';

/**
 * REQUEST LIFECYCLE (in the order Nest runs it)
 *
 *  Client request
 *   1. Middleware ........ RequestIdMiddleware, LoggerMiddleware        (configure() below)
 *   2. Guards ............ RateLimitGuard -> JwtAuthGuard -> RolesGuard  (APP_GUARD, in this order)
 *                          + route-level guards such as SelfOrAdminGuard (@UseGuards)
 *   3. Interceptors (before) LoggingInterceptor -> TimeoutInterceptor -> TransformInterceptor
 *   4. Pipes ............. AppValidationPipe (DTOs), ParseIdPipe, CategoryPipe
 *   5. Controller ........ routing + calls the service
 *   6. Service ........... business logic
 *   7. Interceptors (after) run in reverse order and wrap the result: { success, data, ... }
 *   8. Exception filter .. AllExceptionsFilter turns any thrown error into a JSON error body
 *  Response to client
 */
@Module({
  imports: [DatabaseModule,ProductsModule, ReviewsModule, UsersModule, AuthModule, CartModule, OrdersModule],
  providers: [
    // Guards run in the order they are registered here.
    { provide: APP_GUARD, useClass: RateLimitGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },

    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: TimeoutInterceptor },
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },

    { provide: APP_PIPE, useClass: AppValidationPipe },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware, LoggerMiddleware).forRoutes('*');
  }
}
