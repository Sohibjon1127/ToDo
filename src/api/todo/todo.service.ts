import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Todo } from 'generated/prisma';
import { BaseService } from 'src/infrastructure/base/base.service';
import { successRes } from 'src/infrastructure/response/success';
import { ISuccess } from 'src/infrastructure/response/success.interface';
import { IToken } from 'src/infrastructure/token/interface';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';

@Injectable()
export class TodoService extends BaseService<
  CreateTodoDto,
  UpdateTodoDto,
  Todo
> {
  constructor(protected readonly prisma: PrismaService) {
    super(prisma, prisma.todo);
  }

  async createUser(
    createTodoDto: CreateTodoDto,
    user: IToken,
  ): Promise<ISuccess> {
    const { createdAd, expiredAd } = createTodoDto;
    const nowDate = new Date();
    nowDate.setHours(nowDate.getHours() + 5);

    if (createdAd.getTime() <= nowDate.getTime()) {
      throw new BadRequestException('createdAt must be set to a future time');
    }

    if (expiredAd.getTime() <= createdAd.getTime()) {
      throw new BadRequestException(
        'The expiration date must be after the creation date',
      );
    }

    const todo = await this.prisma.todo.create({
      data: { ...createTodoDto, userId: user.id },
    });

    console.log(todo);

    return successRes(todo);
  }

  async findAllToDoByUser(user: IToken): Promise<ISuccess> {
    const nowDate = new Date();
    nowDate.setHours(nowDate.getHours() + 5);

    const todos = await this.prisma.todo.findMany({
      where: { userId: user.id, expiredAd: { gt: nowDate } },
      orderBy: { expiredAd: 'desc' },
    });

    return successRes(todos);
  }

  async findOne(id: number, user: IToken): Promise<ISuccess> {
    const nowDate = new Date();
    nowDate.setHours(nowDate.getHours() + 5);

    const todo = await this.prisma.todo.findFirst({
      where: { id, userId: user.id, expiredAd: { gt: nowDate } },
    });
    if (!todo) throw new NotFoundException(`Not found ToDo`);

    return successRes(todo);
  }

  async updateToDo(
    id: number,
    updateTodoDto: UpdateTodoDto,
    user: IToken,
  ): Promise<ISuccess> {
    let { createdAd, expiredAd } = updateTodoDto;

    const nowDate = new Date();
    nowDate.setHours(nowDate.getHours() + 5);

    const todo = await this.prisma.todo.findUnique({
      where: { id, userId: user.id, expiredAd: { gt: nowDate } },
    });
    if (!todo) throw new NotFoundException(`Not found ToDo`);

    if (createdAd && createdAd.getTime() <= nowDate.getTime()) {
      throw new BadRequestException('createdAt must be set to a future time');
    }
    createdAd = createdAd ? createdAd : todo.expiredAd;
    if (expiredAd && expiredAd.getTime() <= createdAd.getTime()) {
      throw new BadRequestException(
        'The expiration date must be after the creation date',
      );
    }

    return this.update(id, updateTodoDto);
  }

  async remove(id: number, user: IToken): Promise<ISuccess> {
    const nowDate = new Date();
    nowDate.setHours(nowDate.getHours() + 5);

    const todo = await this.prisma.todo.findUnique({
      where: { id, userId: user.id, expiredAd: { gt: nowDate } },
    });
    if (!todo) throw new NotFoundException(`Not found ToDo`);

    return this.delete(id);
  }
}
