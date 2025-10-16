import { Module } from '@nestjs/common';
import { TokenService } from 'src/infrastructure/token/Token';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
  controllers: [UserController],
  providers: [UserService, TokenService],
})
export class UserModule {}
