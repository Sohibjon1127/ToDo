import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { GetRequestUser } from 'src/common/decorator/get-request-user.decorator';
import { AuthGuard } from 'src/common/guard/auth.guard';
import type { IToken } from 'src/infrastructure/token/interface';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { TodoService } from './todo.service';

@Controller('todo')
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  @UseGuards(AuthGuard)
  @Post()
  create(
    @Body() createTodoDto: CreateTodoDto,
    @GetRequestUser('user') user: IToken,
  ) {
    return this.todoService.createUser(createTodoDto, user);
  }

  @UseGuards(AuthGuard)
  @Get()
  findAll(@GetRequestUser('user') user: IToken) {
    return this.todoService.findAllToDoByUser(user);
  }

  @UseGuards(AuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string, @GetRequestUser('user') user: IToken) {
    return this.todoService.findOne(+id, user);
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTodoDto: UpdateTodoDto,
    @GetRequestUser('user') user: IToken,
  ) {
    return this.todoService.updateToDo(+id, updateTodoDto, user);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @GetRequestUser('user') user: IToken) {
    return this.todoService.remove(+id, user);
  }
}
