import { Module } from '@nestjs/common';
import { AuthController } from './auth/auth.controller.js';
import { AuthService } from './auth/auth.service.js';
import { SessionService } from './session.service.js';
import { PermissionGuard } from './guards/permission.guard.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService, SessionService, PermissionGuard],
  exports: [SessionService, PermissionGuard, AuthService],
})
export class IdentityModule {}
