import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ValidationPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TicketService } from '../services/ticket.service';
import { Ticket } from '../entities/ticket.entity';
import { CreateTicketDto } from '../dto/create-ticket.dto';
import { UpdateStatusDto } from '../dto/update-status.dto';
import { AssignTicketDto } from '../dto/assign-ticket.dto';

@Controller('tickets')
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body(ValidationPipe) dto: CreateTicketDto,
  ): Promise<Ticket> {
    return this.ticketService.create(dto);
  }

  @Get()
  async findAll(): Promise<Ticket[]> {
    return this.ticketService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Ticket> {
    return this.ticketService.findOne(id);
  }

  @Patch(':id/estado')
  async updateStatus(
    @Param('id') id: string,
    @Body(ValidationPipe) dto: UpdateStatusDto,
  ): Promise<Ticket> {
    return this.ticketService.updateStatus(id, dto);
  }

  @Patch(':id/asignar')
  async assignTicket(
    @Param('id') id: string,
    @Body(ValidationPipe) dto: AssignTicketDto,
  ): Promise<Ticket> {
    return this.ticketService.assignTicket(id, dto);
  }
}