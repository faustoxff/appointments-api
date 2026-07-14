import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Professional } from './professional.entity';
import { ProfessionalsService } from './professionals.service';
import { CreateProfessionalDto } from './dto/create-professional.dto';
import { UpdateProfessionalDto } from './dto/update-professional.dto';

@ApiTags('professionals')
@Controller('professionals')
export class ProfessionalsController {
  constructor(private readonly professionalsService: ProfessionalsService) {}

  @Post()
  @ApiCreatedResponse({ type: Professional, description: 'Professional created successfully' })
  @ApiConflictResponse({ description: 'Email already in use' })
  create(@Body() dto: CreateProfessionalDto): Promise<Professional> {
    return this.professionalsService.create(dto);
  }

  @Get()
  @ApiOkResponse({ type: [Professional], description: 'List of all professionals' })
  findAll(): Promise<Professional[]> {
    return this.professionalsService.findAll();
  }

  @Get(':id')
  @ApiOkResponse({ type: Professional, description: 'Professional found' })
  @ApiNotFoundResponse({ description: 'Professional not found' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Professional> {
    return this.professionalsService.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ type: Professional, description: 'Professional updated successfully' })
  @ApiNotFoundResponse({ description: 'Professional not found' })
  @ApiConflictResponse({ description: 'Email already in use' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProfessionalDto,
  ): Promise<Professional> {
    return this.professionalsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Professional deleted successfully' })
  @ApiNotFoundResponse({ description: 'Professional not found' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.professionalsService.remove(id);
  }
}
