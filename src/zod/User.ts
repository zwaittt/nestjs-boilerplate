import * as z from 'nestjs-zod/z';
import { createZodDto } from 'nestjs-zod/dto';

export const UserModel = z.object({
  id: z.number().int(),
  uid: z.string(),
  email: z.string(),
  name: z.string().nullish(),
  deletedAt: z.date().nullish(),
});

export class UserDto extends createZodDto(UserModel) {
}
