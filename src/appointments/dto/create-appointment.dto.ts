import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Min } from 'class-validator';
import { AppointmentStatus } from '../appointment.entity';

export class CreateAppointmentDto {
  @ApiProperty({ example: 1, description: 'ID of the client' })
  @IsInt()
  @Min(1)
  clientId: number;

  @ApiProperty({ example: 1, description: 'ID of the professional' })
  @IsInt()
  @Min(1)
  professionalId: number;

  @ApiProperty({ example: '2026-08-15', description: 'Date in YYYY-MM-DD format' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be in YYYY-MM-DD format' })
  date: string;

  @ApiProperty({ example: '10:30', description: 'Time in HH:mm format' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^\d{2}:\d{2}$/, { message: 'time must be in HH:mm format' })
  time: string;

  @ApiPropertyOptional({ enum: AppointmentStatus, default: AppointmentStatus.PENDING })
  @IsOptional()
  @IsEnum(AppointmentStatus)
  status?: AppointmentStatus;

  @ApiPropertyOptional({ example: 'Control anual', description: 'Additional notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}
