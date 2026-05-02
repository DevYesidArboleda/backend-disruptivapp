import { IsEmail, IsNotEmpty } from 'class-validator';

export class AssignTicketDto {
  @IsEmail({}, { message: 'Debe proporcionar un correo válido' })
  @IsNotEmpty({ message: 'El email del responsable es requerido' })
  emailAsignado: string;
}