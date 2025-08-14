import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthGuard } from '@/guards/auth.guard';
import { SWAGGER_AUTH_KEY } from '@/utils/constants';
import { UsersService } from './users.service';
import { UserDto } from './users.dto';

@ApiTags('User')
@ApiBearerAuth(SWAGGER_AUTH_KEY)
@UseGuards(AuthGuard)
@Controller({
  path: 'users',
  version: '1',
})
export class UsersController {
  constructor(private usersService: UsersService) {}
  @ApiOkResponse({ type: UserDto })
  @Get('current')
  getCurrent(@Req() request: Request) {
    return this.usersService.findUser(request.user.uid);
  }
}
