
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, Index, UpdateDateColumn } from "typeorm";
import { User } from "./user.entity";


@Entity("user_sessions")
@Index("IDX_SESSION_USER_ACTIVE", ["userId", "isActive"])
export class UserSession {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "uuid", name: "user_id" })
    userId!: string;

    @ManyToOne(() => User, { onDelete: "CASCADE" })
    @JoinColumn({ name: "user_id" })
    user!: User;

    @Column({ type: "boolean", default: true, name: "is_active" })
    isActive!: boolean;

    @Column({ type: "varchar", length: 500, nullable: true, name: "user_agent" })
    userAgent!: string | null;

    @Column({ type: "varchar", length: 45, nullable: true, name: "ip_address" })
    ipAddress!: string | null;

    @Column({ type: "timestamptz", name: "expires_at" })
    expiresAt!: Date;

    @CreateDateColumn({ type: "timestamptz", name: "created_at" })
    createdAt!: Date;

    @UpdateDateColumn({ type: "timestamptz", name: "updated_at" })
    updatedAt!: Date;
}
