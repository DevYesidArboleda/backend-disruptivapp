import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum TicketStatus {
  PENDIENTE = 'pendiente',
  EN_PROGRESO = 'en_progreso',
  RESUELTO = 'resuelto',
  CERRADO = 'cerrado',
}

export enum TicketPriority {
  BAJA = 'baja',
  MEDIA = 'media',
  ALTA = 'alta',
  CRITICA = 'critica',
}

@Entity('tickets')
export class Ticket {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  titulo: string;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({
    type: 'enum',
    enum: TicketStatus,
    default: TicketStatus.PENDIENTE,
  })
  estado: TicketStatus;

  @CreateDateColumn({ name: 'fecha_creacion' })
  fechaCreacion: Date;

  @Column({ name: 'fecha_asignacion', type: 'timestamp', nullable: true })
  fechaAsignacion: Date | null;

  @Column({ name: 'email_asignado', type: 'varchar', length: 255, nullable: true })
  emailAsignado: string | null;

  @Column({
    type: 'enum',
    enum: TicketPriority,
    default: TicketPriority.MEDIA,
  })
  prioridad: TicketPriority;

  @UpdateDateColumn({ name: 'fecha_actualizacion' })
  fechaActualizacion: Date;
}