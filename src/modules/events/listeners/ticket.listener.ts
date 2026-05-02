import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { TicketAssignedEvent } from '../events/ticket-assigned.event';
import { MailService } from '../../mail/services/mail.service';

@Injectable()
export class TicketListener {
  private readonly logger = new Logger(TicketListener.name);

  constructor(private readonly mailService: MailService) {}

  @OnEvent('ticket.assigned', { async: true })
  async onTicketAssigned(event: TicketAssignedEvent): Promise<void> {
    this.logger.log(`📨 Evento recibido: ${event.name} - Ticket ${event.payload.id}`);
    
    try {
      await this.mailService.sendAssignmentEmail(
        event.payload.emailAsignado,
        {
          id: event.payload.id,
          titulo: event.payload.titulo,
          descripcion: event.payload.descripcion,
          prioridad: event.payload.prioridad,
        }
      );
      this.logger.log(`✅ Correo enviado exitosamente a ${event.payload.emailAsignado}`);
    } catch (error) {
      this.logger.error(`❌ Error enviando correo: ${error.message}`);
      // Aquí podrías implementar reintentos o guardar en cola de fallidos
    }
  }
}