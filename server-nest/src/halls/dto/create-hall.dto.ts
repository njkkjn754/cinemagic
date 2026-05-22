import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, Min, IsIn } from 'class-validator';

export class CreateHallDto {
  @ApiProperty({ example: 'small', enum: ['small', 'large', 'vip'] })
  @IsString()
  @IsIn(['small', 'large', 'vip'])
  id: string;

  @ApiProperty({ example: 'Малый зал' })
  @IsString()
  name: string;

  @ApiProperty({ example: 50 })
  @IsInt()
  @Min(1)
  capacity: number;
}