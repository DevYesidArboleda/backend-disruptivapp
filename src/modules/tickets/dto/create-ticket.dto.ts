import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';
import { TicketPriority } from '../entities/ticket.entity';

export class CreateTicketDto {
  @IsString()
  @IsNotEmpty({ message: 'El título es requerido' })
  titulo: string;

  @IsString()
  @IsNotEmpty({ message: 'La descripción es requerida' })
  descripcion: string;

  @IsEnum(TicketPriority, { message: 'Prioridad no válida' })
  @IsOptional()
  prioridad?: TicketPriority;
}