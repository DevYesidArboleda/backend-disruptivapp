import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Ticket, TicketStatus } from '../entities/ticket.entity';
import { CreateTicketDto } from '../dto/create-ticket.dto';
import { UpdateStatusDto } from '../dto/update-status.dto';
import { AssignTicketDto } from '../dto/assign-ticket.dto';
import { TicketAssignedEvent } from '../../events/events/ticket-assigned.event';

@Injectable()
export class TicketService {
  constructor(
    @InjectRepository(Ticket)
    private ticketRepository: Repository<Ticket>,
    private eventEmitter: EventEmitter2,
  ) {}

  // ========== CRUD BÁSICO ==========
  
  async create(dto: CreateTicketDto): Promise<Ticket> {
    const ticket = this.ticketRepository.create(dto);
    return await this.ticketRepository.save(ticket);
  }

  async findAll(): Promise<Ticket[]> {
    return await this.ticketRepository.find({
      order: { fechaCreacion: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Ticket> {
    const ticket = await this.ticketRepository.findOne({ where: { id } });
    if (!ticket) {
      throw new NotFoundException(`Ticket con ID ${id} no encontrado`);
    }
    return ticket;
  }

  // ========== CAMBIO DE ESTADO ==========

  async updateStatus(id: string, dto: UpdateStatusDto): Promise<Ticket> {
    const ticket = await this.findOne(id);
    
    const validTransitions = this.getValidTransitions(ticket.estado);
    if (!validTransitions.includes(dto.estado)) {
      throw new BadRequestException(
        `Transición inválida: "${ticket.estado}" → "${dto.estado}". Permitidas: ${validTransitions.join(', ')}`
      );
    }

    ticket.estado = dto.estado;
    return await this.ticketRepository.save(ticket);
  }

  // ========== ASIGNACIÓN + OBSERVER ==========

  async assignTicket(id: string, dto: AssignTicketDto): Promise<Ticket> {
    const ticket = await this.findOne(id);
    
    if (ticket.emailAsignado === dto.emailAsignado) {
      throw new BadRequestException('El ticket ya está asignado a este correo');
    }

    // Actualizar datos
    ticket.emailAsignado = dto.emailAsignado;
    ticket.fechaAsignacion = new Date();
    
    // Auto-transición de estado
    if (ticket.estado === TicketStatus.PENDIENTE) {
      ticket.estado = TicketStatus.EN_PROGRESO;
    }

    const updatedTicket = await this.ticketRepository.save(ticket);

    // ===== PATRÓN OBSERVER: Emitir evento =====
    // El servicio no sabe quién escucha, solo emite el evento
    const event = TicketAssignedEvent.fromTicket(updatedTicket);
    this.eventEmitter.emit(event.name, event);
    // ==========================================

    return updatedTicket;
  }

  // ========== UTILIDADES ==========

  private getValidTransitions(currentStatus: TicketStatus): TicketStatus[] {
    const transitions: Record<TicketStatus, TicketStatus[]> = {
      [TicketStatus.PENDIENTE]: [TicketStatus.EN_PROGRESO, TicketStatus.CERRADO],
      [TicketStatus.EN_PROGRESO]: [TicketStatus.RESUELTO, TicketStatus.PENDIENTE],
      [TicketStatus.RESUELTO]: [TicketStatus.CERRADO, TicketStatus.EN_PROGRESO],
      [TicketStatus.CERRADO]: [TicketStatus.PENDIENTE],
    };
    return transitions[currentStatus] || [];
  }
}