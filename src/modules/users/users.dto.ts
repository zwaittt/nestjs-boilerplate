import { createZodDto } from 'nestjs-zod';
import { UserModel } from '@/zod';

export class UserDto extends createZodDto(UserModel) {}
