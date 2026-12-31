import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, Index } from "typeorm";

import { Events } from "./event.entity";

@Entity("event_media")
@Index("IDX_EVENT_MEDIA_EVENT", ["event"])
export class EventMedia {

    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => Events, (event) => event.media,
        { nullable: false, onDelete: "CASCADE" })
    @JoinColumn({ name: "event_id" })
    event!: Events;

    @Column({ type: "varchar", length: 255, name: "file_name" })
    fileName!: string;

    @Column({ type: "varchar", length: 100, name: "mime_type" })
    mimeType!: string;

    @CreateDateColumn({ type: "timestamptz", name: "created_at" })
    createdAt!: Date;
}
