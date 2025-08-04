import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    HttpStatus,
    UseFilters,
    UseGuards,
    ValidationPipe,
    ParseIntPipe,
} from '@nestjs/common';
import { BlogService } from './blog.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { PaginationDto } from './dto/pagination.dto';
import { HttpExceptionFilter } from 'src/common/filters/http-exception.filter';

@Controller('api/v1/blogs')
@UseFilters(HttpExceptionFilter)
export class BlogController {
    constructor(private readonly blogService: BlogService) { }

    @Post()
    async create(@Body(ValidationPipe) createBlogDto: CreateBlogDto) {
        const blog = await this.blogService.create(createBlogDto);
        return {
            statusCode: HttpStatus.CREATED,
            message: 'Blog created successfully',
            data: blog,
        };
    }

    @Get()
    async findAll(@Query(ValidationPipe) paginationDto: PaginationDto) {
        const result = await this.blogService.findAll(paginationDto);
        return {
            statusCode: HttpStatus.OK,
            message: 'Blogs retrieved successfully',
            ...result,
        };
    }

    @Get('stats')
    async getStats() {
        const stats = await this.blogService.getStats();
        return {
            statusCode: HttpStatus.OK,
            message: 'Blog statistics retrieved successfully',
            data: stats,
        };
    }

    @Get('slug/:slug')
    async findBySlug(@Param('slug') slug: string) {
        const blog = await this.blogService.findBySlug(slug);
        return {
            statusCode: HttpStatus.OK,
            message: 'Blog retrieved successfully',
            data: blog,
        };
    }

    @Get(':id')
    async findOne(@Param('id', ParseIntPipe) id: number) {
        const blog = await this.blogService.findOne(id);
        return {
            statusCode: HttpStatus.OK,
            message: 'Blog retrieved successfully',
            data: blog,
        };
    }

    @Patch(':id')
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body(ValidationPipe) updateBlogDto: UpdateBlogDto,
    ) {
        const blog = await this.blogService.update(id, updateBlogDto);
        return {
            statusCode: HttpStatus.OK,
            message: 'Blog updated successfully',
            data: blog,
        };
    }

    @Delete(':id')
    async remove(@Param('id', ParseIntPipe) id: number) {
        const result = await this.blogService.remove(id);
        return {
            statusCode: HttpStatus.OK,
            ...result,
        };
    }

    @Post(':id/restore')
    async restore(@Param('id', ParseIntPipe) id: number) {
        const blog = await this.blogService.restore(id);
        return {
            statusCode: HttpStatus.OK,
            message: 'Blog restored successfully',
            data: blog,
        };
    }
}
