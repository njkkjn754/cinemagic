import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsOptional, IsUrl, Min, MaxLength } from 'class-validator';

export class CreateMovieDto {
  @ApiProperty({ example: 'Дюна: Часть вторая' })
  @IsString()
  @MaxLength(255)
  title: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'фантастика' })
  @IsString()
  genre: string;

  @ApiProperty({ example: 166 })
  @IsInt()
  @Min(1)
  duration: number;

  @ApiProperty({ example: '2025-01-01' })
  @IsOptional()
  startDate?: string;

  @ApiProperty({ example: '2025-12-31' })
  @IsOptional()
  endDate?: string;

  @ApiProperty({ example: 'Тимоти Шаламе, Зендея', required: false })
  @IsOptional()
  @IsString()
  actors?: string;

  @ApiProperty({ example: 'https://example.com/poster.jpg', required: false })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;
}