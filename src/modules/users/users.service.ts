import { Injectable } from '@nestjs/common';
import { AxiosService } from '@pixocial/nestjs-shared';
import { PrismaService } from '../shared/prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly axios: AxiosService,
  ) {}

  async findUser(uid: string) {
    const res = await this.axios.get('/users/me');
    return this.prismaService.user.findUnique({
      where: { uid, ...res.data },
    });
  }
}
