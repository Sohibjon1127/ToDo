import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { GetRequestUser } from 'src/common/decorator/get-request-user.decorator';
import { AuthGuard } from 'src/common/guard/auth.guard';
import type { IToken } from 'src/infrastructure/token/interface';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  register(@Body() createUserDto: CreateUserDto) {
    return this.userService.signUp(createUserDto);
  }

  @Post('login')
  login(
    @Body() createUserDto: CreateUserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.userService.signIn(createUserDto, res);
  }

  @UseGuards(AuthGuard)
  @Get()
  findOne(@GetRequestUser('user') user: IToken) {
    return this.userService.findOne(user);
  }

  @UseGuards(AuthGuard)
  @Patch()
  update(
    @Body() updateUserDto: UpdateUserDto,
    @GetRequestUser('user') user: IToken,
  ) {
    return this.userService.updateUser(updateUserDto, user);
  }

  @UseGuards(AuthGuard)
  @Delete()
  remove(@GetRequestUser('user') user: IToken) {
    return this.userService.remove(user);
  }
}
