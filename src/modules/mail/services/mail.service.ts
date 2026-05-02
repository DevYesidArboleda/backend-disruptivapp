import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

interface AssignmentEmailData {
  id: string;
  titulo: string;
  descripcion: string;
  prioridad: string;
}

@Injectable()
export class MailService {
  private resend: Resend;
  private readonly logger = new Logger(MailService.name);
  private readonly fromEmail: string;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    
    if (!apiKey) {
      this.logger.error('❌ RESEND_API_KEY no configurada');
      throw new Error('RESEND_API_KEY es requerida');
    }

    this.resend = new Resend(apiKey);
    this.fromEmail = this.configService.get('RESEND_FROM_EMAIL', 'onboarding@resend.dev');
  }

  /**
   * Envía correo de asignación usando Resend
   */
  async sendAssignmentEmail(to: string, ticketData: AssignmentEmailData): Promise<void> {
    this.logger.log(`📧 Enviando correo vía Resend a: ${to}`);

    try {
      const { data, error } = await this.resend.emails.send({
        from: `Sistema de Tickets <${this.fromEmail}>`,
        to: [to],
        subject: `🎫 Nuevo ticket asignado: ${ticketData.titulo}`,
        html: this.buildEmailTemplate(ticketData),
        text: this.buildPlainText(ticketData), // Fallback para clientes sin HTML
      });

      if (error) {
        this.logger.error(`❌ Error de Resend: ${error.message}`);
        throw new Error(`Resend error: ${error.message}`);
      }

      this.logger.log(`✅ Correo enviado exitosamente. ID: ${data?.id}`);
    } catch (error) {
      this.logger.error(`❌ Fallo al enviar correo: ${error?.message}`);
      throw error;
    }
  }

  /**
   * Template HTML del correo
   */
  private buildEmailTemplate(data: AssignmentEmailData): string {
    const priorityColors = {
      baja: { bg: '#d1fae5', text: '#065f46', label: 'BAJA' },
      media: { bg: '#fef3c7', text: '#92400e', label: 'MEDIA' },
      alta: { bg: '#fee2e2', text: '#991b1b', label: 'ALTA' },
      critica: { bg: '#dc2626', text: '#ffffff', label: 'CRÍTICA' },
    };

    const p = priorityColors[data.prioridad] || priorityColors.media;

    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Nuevo Ticket Asignado</title>
        <style>
          body { 
            margin: 0; 
            padding: 0; 
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; 
            background-color: #f3f4f6; 
          }
          .wrapper { 
            max-width: 600px; 
            margin: 0 auto; 
            padding: 20px; 
          }
          .container { 
            background: #ffffff; 
            border-radius: 16px; 
            overflow: hidden; 
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); 
          }
          .header { 
            background: #111827; 
            padding: 32px 24px; 
            text-align: center; 
          }
          .header h1 { 
            color: #ffffff; 
            margin: 0; 
            font-size: 24px; 
            font-weight: 700; 
          }
          .header-icon { 
            font-size: 40px; 
            margin-bottom: 12px; 
          }
          .content { 
            padding: 32px 24px; 
          }
          .greeting { 
            color: #374151; 
            font-size: 16px; 
            line-height: 1.6; 
            margin-bottom: 24px; 
          }
          .ticket-box { 
            background: #f9fafb; 
            border: 1px solid #e5e7eb; 
            border-radius: 12px; 
            padding: 24px; 
            margin-bottom: 24px; 
          }
          .ticket-title { 
            color: #111827; 
            font-size: 20px; 
            font-weight: 700; 
            margin: 0 0 16px 0; 
          }
          .ticket-meta { 
            margin-bottom: 16px; 
          }
          .meta-row { 
            display: flex; 
            align-items: center; 
            margin-bottom: 8px; 
            font-size: 14px; 
            color: #4b5563; 
          }
          .meta-label { 
            font-weight: 600; 
            width: 80px; 
            color: #6b7280; 
          }
          .badge { 
            display: inline-block; 
            padding: 6px 14px; 
            border-radius: 9999px; 
            font-size: 12px; 
            font-weight: 700; 
            letter-spacing: 0.05em; 
          }
          .description-box { 
            background: #ffffff; 
            border: 1px solid #e5e7eb; 
            border-radius: 8px; 
            padding: 16px; 
            margin-top: 16px; 
          }
          .description-label { 
            font-size: 12px; 
            font-weight: 600; 
            color: #6b7280; 
            text-transform: uppercase; 
            letter-spacing: 0.05em; 
            margin-bottom: 8px; 
          }
          .description-text { 
            color: #374151; 
            font-size: 14px; 
            line-height: 1.6; 
            margin: 0; 
          }
          .cta { 
            text-align: center; 
            margin: 24px 0; 
          }
          .cta-button { 
            display: inline-block; 
            background: #2563eb; 
            color: #ffffff; 
            text-decoration: none; 
            padding: 14px 32px; 
            border-radius: 8px; 
            font-weight: 600; 
            font-size: 15px; 
          }
          .footer { 
            background: #f9fafb; 
            padding: 24px; 
            text-align: center; 
            border-top: 1px solid #e5e7eb; 
          }
          .footer p { 
            color: #9ca3af; 
            font-size: 13px; 
            margin: 4px 0; 
          }
        </style>
      </head>
      <body>
        <div class="wrapper">
          <div class="container">
            <div class="header">
              <div class="header-icon">🎫</div>
              <h1>Nuevo Ticket Asignado</h1>
            </div>
            
            <div class="content">
              <p class="greeting">
                Hola,<br>
                Se te ha asignado un nuevo ticket de soporte técnico en la plataforma.
              </p>
              
              <div class="ticket-box">
                <h2 class="ticket-title">${this.escapeHtml(data.titulo)}</h2>
                
                <div class="ticket-meta">
                  <div class="meta-row">
                    <span class="meta-label">ID:</span>
                    <code style="background:#e5e7eb;padding:2px 8px;border-radius:4px;font-size:12px;">${data.id}</code>
                  </div>
                  <div class="meta-row">
                    <span class="meta-label">Prioridad:</span>
                    <span class="badge" style="background:${p.bg};color:${p.text};">${p.label}</span>
                  </div>
                </div>
                
                <div class="description-box">
                  <div class="description-label">Descripción</div>
                  <p class="description-text">${this.escapeHtml(data.descripcion)}</p>
                </div>
              </div>
              
              <div class="cta">
                <a href="#" class="cta-button">Ver en Plataforma</a>
              </div>
              
              <p style="color:#6b7280;font-size:13px;text-align:center;">
                Por favor, revisa el sistema para gestionar este ticket.
              </p>
            </div>
            
            <div class="footer">
              <p>Este es un correo automático del Sistema de Gestión de Tickets</p>
              <p>© ${new Date().getFullYear()} — Plataforma Interna</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Versión texto plano (fallback)
   */
  private buildPlainText(data: AssignmentEmailData): string {
    return `
NUEVO TICKET ASIGNADO
=====================

Título: ${data.titulo}
ID: ${data.id}
Prioridad: ${data.prioridad.toUpperCase()}

DESCRIPCIÓN:
${data.descripcion}

---
Este es un correo automático del Sistema de Gestión de Tickets.
    `.trim();
  }

  /**
   * Escapa caracteres HTML para prevenir XSS
   */
  private escapeHtml(text: string): string {
    const div = { toString: () => text }; // Simulación, en realidad no necesitamos DOM
    // En Node.js usamos un approach simple:
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}