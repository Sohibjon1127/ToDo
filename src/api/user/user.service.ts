import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Response } from 'express';
import { User } from 'generated/prisma';
import { BaseService } from 'src/infrastructure/base/base.service';
import { successRes } from 'src/infrastructure/response/success';
import { ISuccess } from 'src/infrastructure/response/success.interface';
import { IToken } from 'src/infrastructure/token/interface';
import { TokenService } from 'src/infrastructure/token/Token';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService extends BaseService<
  CreateUserDto,
  UpdateUserDto,
  User
> {
  constructor(
    protected readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
  ) {
    super(prisma, prisma.user);
  }
  async signUp(createUserDto: CreateUserDto): Promise<ISuccess> {
    const { email } = createUserDto;
    const checkUser = await this.prisma.user.findUnique({ where: { email } });
    if (checkUser) throw new ConflictException(`User already has`);

    return this.create(createUserDto);
  }

  async signIn(createUserDto: CreateUserDto, res: Response): Promise<ISuccess> {
    const { email, password } = createUserDto;
    const checkUser = await this.prisma.user.findUnique({ where: { email } });
    if (!checkUser) {
      throw new NotFoundException('Not found User');
    }

    if (checkUser.password !== password) {
      throw new UnauthorizedException('Invalid password');
    }

    const payload: IToken = {
      id: checkUser?.id!,
      email: checkUser?.email!,
    };

    const accessToken = await this.tokenService.accessToken(payload);
    const refreshToken = await this.tokenService.refreshToken(payload);
    await this.tokenService.writeCookie(res, 'userToken', refreshToken, 15);
    return successRes({ token: accessToken });
  }

  async findOne(user: IToken): Promise<ISuccess> {
    const checkUser = await this.prisma.user.findUnique({
      where: { id: user.id },
    });
    if (!checkUser) throw new NotFoundException(`Not found User`);

    return successRes(checkUser);
  }

  async updateUser(
    updateUserDto: UpdateUserDto,
    user: IToken,
  ): Promise<ISuccess> {
    let email: any = updateUserDto.email;
    const checkUser = await this.prisma.user.findUnique({
      where: { id: user.id },
    });
    if (!checkUser) throw new NotFoundException(`Not found User`);

    const checkEmail = await this.prisma.user.findMany({
      where: { email },
      select: { email: true },
    });
    email = { email };

    if (checkEmail.includes(email) && checkUser.email !== email.email)
      throw new ConflictException(`Email already has`);

    return this.update(user.id, updateUserDto);
  }

  async remove(user: IToken): Promise<ISuccess> {
    const checkUser = await this.prisma.user.findUnique({
      where: { id: user.id },
    });
    if (!checkUser) throw new NotFoundException(`Not found User`);

    return this.delete(user.id);
  }
}
