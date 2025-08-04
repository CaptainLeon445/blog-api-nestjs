import {
    Table,
    Column,
    Model,
    DataType,
    PrimaryKey,
    AutoIncrement,
    CreatedAt,
    UpdatedAt,
    DeletedAt,
    AllowNull,
    Unique,
} from 'sequelize-typescript';

export interface BlogCreationAttributes {
    title: string;
    slug: string;
    content: string;
    excerpt?: string;
    author: string;
    featuredImage?: string;
    tags?: string[];
    status?: 'draft' | 'published' | 'archived';
    isActive?: boolean;
    viewCount?: number;
  }

@Table({
    tableName: 'blogs',
    paranoid: true, // Enables soft delete
    timestamps: true,
})
export class Blog extends Model<Blog, BlogCreationAttributes> {
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    declare id: number;

    @AllowNull(false)
    @Column(DataType.STRING(255))
    title: string;

    @Unique
    @AllowNull(false)
    @Column(DataType.STRING(255))
    slug: string;

    @AllowNull(false)
    @Column(DataType.TEXT)
    content: string;

    @Column(DataType.TEXT)
    excerpt: string;

    @AllowNull(false)
    @Column(DataType.STRING(100))
    author: string;

    @Column(DataType.STRING(255))
    featuredImage: string;

    @Column({
        type: DataType.ARRAY(DataType.STRING),
        defaultValue: [],
    })
    tags: string[];

    @Column({
        type: DataType.ENUM('draft', 'published', 'archived'),
        defaultValue: 'draft',
    })
    status: 'draft' | 'published' | 'archived';

    @Column({
        type: DataType.BOOLEAN,
        defaultValue: true,
    })
    isActive: boolean;

    @Column(DataType.INTEGER)
    viewCount: number;

    @CreatedAt
    declare createdAt: Date;

    @UpdatedAt
    declare updatedAt: Date;

    @DeletedAt
    declare deletedAt: Date;
}