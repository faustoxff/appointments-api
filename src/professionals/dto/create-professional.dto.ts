import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateProfessionalDto {
  @ApiProperty({ example: 'Dr. Juan Pérez', description: 'Full name of the professional' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: 'Cardiología', description: 'Area of specialty' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  specialty: string;

  @ApiProperty({ example: 'juan.perez@clinica.com', description: 'Unique email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
