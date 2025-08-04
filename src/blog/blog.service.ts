import {
    Injectable,
    NotFoundException,
    ConflictException,
    BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Blog } from './blog.model';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { PaginationDto } from './dto/pagination.dto';
import { col, fn, Op, WhereOptions } from 'sequelize';

@Injectable()
export class BlogService {
    constructor(
        @InjectModel(Blog)
        private readonly blogModel: typeof Blog,
    ) { }

    async create(createBlogDto: CreateBlogDto): Promise<Blog> {
        try {
            const slug = this.generateSlug(createBlogDto.title);

            // Check if slug already exists
            const existingBlog = await this.blogModel.findOne({ where: { slug } });
            if (existingBlog) {
                throw new ConflictException('Blog with this title already exists');
            }

            const blogData = {
                ...createBlogDto,
                slug,
                viewCount: 0,
                excerpt: createBlogDto.excerpt || this.generateExcerpt(createBlogDto.content),
            };

            return await this.blogModel.create(blogData);
        } catch (error) {
            if (error instanceof ConflictException) {
                throw error;
            }
            throw new BadRequestException('Failed to create blog');
        }
    }

    async findAll(paginationDto: PaginationDto) {
        const { page = 1, limit = 10, search, status, author,
            sortBy = 'createdAt',
            sortOrder = 'DESC'
        } = paginationDto;
        const offset = (page - 1) * limit;

        // Build where conditions
        const whereConditions: WhereOptions = {
            isActive: true,
        };

        if (status) {
            whereConditions.status = status;
        }

        if (author) {
            whereConditions.author = { [Op.iLike]: `%${author}%` };
        }

        if (search) {
            (whereConditions as any)[Op.or] = [
                { title: { [Op.iLike]: `%${search}%` } },
                { content: { [Op.iLike]: `%${search}%` } },
                { author: { [Op.iLike]: `%${search}%` } },
            ];
        }

        const { count, rows } = await this.blogModel.findAndCountAll({
            where: whereConditions,
            limit,
            offset,
            order: [[sortBy, sortOrder]],
            attributes: {
                exclude: ['deletedAt'],
            },
        });

        return {
            data: rows,
            pagination: {
                total: count,
                page,
                limit,
                totalPages: Math.ceil(count / limit),
                hasNextPage: page < Math.ceil(count / limit),
                hasPrevPage: page > 1,
            },
        };
    }

    async findOne(id: number): Promise<Blog> {
        const blog = await this.blogModel.findOne({
            where: { id, isActive: true },
            attributes: { exclude: ['deletedAt'] },
        });

        if (!blog) {
            throw new NotFoundException(`Blog with ID ${id} not found`);
        }

        // Increment view count
        await blog.increment('viewCount');

        return blog;
    }

    async findBySlug(slug: string): Promise<Blog> {
        const blog = await this.blogModel.findOne({
            where: { slug, isActive: true },
            attributes: { exclude: ['deletedAt'] },
        });

        if (!blog) {
            throw new NotFoundException(`Blog with slug '${slug}' not found`);
        }

        // Increment view count
        await blog.increment('viewCount');

        return blog;
    }

    async update(id: number, updateBlogDto: UpdateBlogDto): Promise<Blog> {
        const blog = await this.findOne(id);

        try {
            const updateData: any = { ...updateBlogDto };

            // Generate new slug if title is being updated
            if (updateBlogDto.title && updateBlogDto.title !== blog.title) {
                const newSlug = this.generateSlug(updateBlogDto.title);
                const existingBlog = await this.blogModel.findOne({
                    where: { slug: newSlug, id: { [Op.ne]: id } },
                });

                if (existingBlog) {
                    throw new ConflictException('Blog with this title already exists');
                }

                updateData.slug = newSlug;
            }

            // Update excerpt if content is being updated
            if (updateBlogDto.content) {
                updateData.excerpt = updateBlogDto.excerpt || this.generateExcerpt(updateBlogDto.content);
            }

            await blog.update(updateData);
            return blog.reload();
        } catch (error) {
            if (error instanceof ConflictException) {
                throw error;
            }
            throw new BadRequestException('Failed to update blog');
        }
    }

    async remove(id: number): Promise<{ message: string }> {
        const blog = await this.findOne(id);
        await blog.destroy(); // Soft delete due to paranoid: true
        return { message: `Blog with ID ${id} has been deleted` };
    }

    async restore(id: number): Promise<Blog> {
        const blog = await this.blogModel.findOne({
            where: { id },
            paranoid: false, // Include soft deleted records
        });

        if (!blog) {
            throw new NotFoundException(`Blog with ID ${id} not found`);
        }

        if (!blog.deletedAt) {
            throw new BadRequestException('Blog is not deleted');
        }

        await blog.restore();
        return blog.reload();
    }

    async getStats() {
        const totalBlogs = await this.blogModel.count({ where: { isActive: true } });
        const publishedBlogs = await this.blogModel.count({
            where: { status: 'published', isActive: true },
        });
        const draftBlogs = await this.blogModel.count({
            where: { status: 'draft', isActive: true },
        });
        const archivedBlogs = await this.blogModel.count({
            where: { status: 'archived', isActive: true },
        });

        const topAuthors = await this.blogModel.findAll({
            attributes: [
                'author',
                [fn('COUNT', col('id')), 'blogCount'],
            ],
            where: { isActive: true },
            group: ['author'],
            order: [[fn('COUNT', col('id')), 'DESC']],
            limit: 5,
        });

        return {
            totalBlogs,
            publishedBlogs,
            draftBlogs,
            archivedBlogs,
            topAuthors,
        };
    }

    private generateSlug(title: string): string {
        return title
            .toLowerCase()
            .replace(/[^a-z0-9 -]/g, '') // Remove special characters
            .replace(/\s+/g, '-') // Replace spaces with hyphens
            .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
            .trim();
    }

    private generateExcerpt(content: string, maxLength: number = 200): string {
        const plainText = content.replace(/<[^>]*>/g, ''); // Remove HTML tags
        return plainText.length > maxLength
            ? plainText.substring(0, maxLength).trim() + '...'
            : plainText;
    }
}