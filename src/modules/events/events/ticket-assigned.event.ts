import { Ticket } from '../../tickets/entities/ticket.entity';

export interface TicketAssignedPayload {
  id: string;
  titulo: string;
  descripcion: string;
  prioridad: string;
  emailAsignado: string;
  fechaAsignacion: Date;
}

export class TicketAssignedEvent {
  public readonly name = 'ticket.assigned';
  public readonly timestamp: Date;

  constructor(public readonly payload: TicketAssignedPayload) {
    this.timestamp = new Date();
  }

  static fromTicket(ticket: Ticket): TicketAssignedEvent {
    return new TicketAssignedEvent({
      id: ticket.id,
      titulo: ticket.titulo,
      descripcion: ticket.descripcion,
      prioridad: ticket.prioridad,
      emailAsignado: ticket.emailAsignado!,
      fechaAsignacion: ticket.fechaAsignacion!,
    });
  }
}