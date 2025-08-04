import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsArray,
    IsEnum,
    IsBoolean,
    MaxLength,
    MinLength,
  } from 'class-validator';
  import { Transform } from 'class-transformer';
  
  export class CreateBlogDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(5)
    @MaxLength(255)
    title: string;
  
    @IsString()
    @IsNotEmpty()
    @MinLength(10)
    content: string;
  
    @IsOptional()
    @IsString()
    @MaxLength(500)
    excerpt?: string;
  
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    author: string;
  
    @IsOptional()
    @IsString()
    featuredImage?: string;
  
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    tags?: string[];
  
    @IsOptional()
    @IsEnum(['draft', 'published', 'archived'])
    status?: 'draft' | 'published' | 'archived';
  
    @IsOptional()
    @IsBoolean()
    @Transform(({ value }) => value === 'true' || value === true)
    isActive?: boolean;
  }