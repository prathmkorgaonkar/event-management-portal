import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from "typeorm";
import { User } from "./user.entity";
import { Category } from "./category.entity";
import { EventMedia } from "./eventMedia.entity";

@Entity("events")
@Index("IDX_EVENTS_PUBLISH_AT", ["publishAt"])
@Index("IDX_EVENTS_USER", ["user"])
@Index("IDX_EVENTS_CATEGORY", ["category"])
export class Events {

    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "varchar", length: 200 })
    title!: string;

    @Column({ type: "text" })
    description!: string;

    @ManyToOne(() => User, { nullable: false, onDelete: "RESTRICT" })
    @JoinColumn({ name: "user_id" })
    user!: User;

    @ManyToOne(() => Category, { nullable: false, onDelete: "RESTRICT" })
    @JoinColumn({ name: "category_id" })
    category!: Category;

    @Column({ type: "timestamptz", name: "publish_at" })
    publishAt!: Date;

    @OneToMany(() => EventMedia, (media) => media.event,
        { cascade: ["insert"] })
    media!: EventMedia[];

    @CreateDateColumn({ type: "timestamptz", name: "created_at" })
    createdAt!: Date;

    @UpdateDateColumn({ type: "timestamptz", name: "updated_at" })
    updatedAt!: Date;

    @DeleteDateColumn({ type: "timestamptz", name: "deleted_at", nullable: true })
    deletedAt!: Date | null;
}
