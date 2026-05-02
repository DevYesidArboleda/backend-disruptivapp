import { Module } from '@nestjs/common';
import { TicketListener } from './listeners/ticket.listener';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [MailModule],
  providers: [TicketListener],
})
export class EventsModule {}