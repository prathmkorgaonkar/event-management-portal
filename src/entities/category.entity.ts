import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity("categories")
export class Category {

    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "varchar", length: 150 })
    name!: string;

    @ManyToOne(() => Category, (category) => category.children,
        { nullable: true, onDelete: "RESTRICT" })
    @JoinColumn({ name: "parent_id" })
    parent!: Category | null;

    @OneToMany(() => Category, (category) => category.parent)
    children!: Category[];

    @CreateDateColumn({ type: "timestamptz", name: "created_at" })
    createdAt!: Date;

    @UpdateDateColumn({ type: "timestamptz", name: "updated_at" })
    updatedAt!: Date;
}
