import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { COUNTRY_PATTERN, CreateDraftAppRequest } from '@asobeast/shared';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateDraftAppDto implements CreateDraftAppRequest {
  @ApiProperty({ example: 'com.example.prelaunch' })
  @IsString()
  @IsNotEmpty()
  url!: string;

  @ApiPropertyOptional({ example: 'us', pattern: COUNTRY_PATTERN.source })
  @IsOptional()
  @Matches(COUNTRY_PATTERN)
  country?: string;

  @ApiPropertyOptional({ example: 'My Pre-launch App' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;
}
