import { IsEnum, IsNotEmpty } from 'class-validator';
import { TicketStatus } from '../entities/ticket.entity';

export class UpdateStatusDto {
  @IsEnum(TicketStatus, { message: 'Estado no válido' })
  @IsNotEmpty()
  estado: TicketStatus;
}