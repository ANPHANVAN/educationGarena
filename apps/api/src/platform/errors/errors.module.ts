import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { AppExceptionFilter } from './app-exception.filter.js';
import { toValidationError } from './validation-error.js';

@Module({
  providers: [
    { provide: APP_FILTER, useClass: AppExceptionFilter },
    {
      provide: APP_PIPE,
      useValue: new StandardSchemaValidationPipe({ exceptionFactory: toValidationError }),
    },
  ],
})
export class ErrorsModule {}
