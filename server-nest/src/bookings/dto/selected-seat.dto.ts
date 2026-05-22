import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsIn, Min } from 'class-validator';

export class SelectedSeatDto {
  @ApiProperty({ example: 4 })
  @IsInt()
  @Min(1)
  row: number;

  @ApiProperty({ example: 5 })
  @IsInt()
  @Min(1)
  number: number;

  @ApiProperty({ example: 'standard', enum: ['standard', 'premium', 'luxury', 'vip'] })
  @IsString()
  @IsIn(['standard', 'premium', 'luxury', 'vip'])
  type: string;
}