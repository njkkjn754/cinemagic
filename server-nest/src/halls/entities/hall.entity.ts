import { ApiProperty } from '@nestjs/swagger';

export class HallEntity {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  capacity: number;
}