import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('App')
@Controller({
  version: '1',
})
export class AppController {
  @Get('ping')
  ping() {
    return 200;
  }
}
