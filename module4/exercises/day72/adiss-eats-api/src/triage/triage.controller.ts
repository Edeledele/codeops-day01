
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { Public } from '../common/decorators/public.decorator';
import { CreateSupportMessageDto } from './dto/create-support-message.dto';
import { TriageService } from './triage.service';

@ApiTags('support')
@Controller('support-messages')
export class TriageController {
  constructor(private readonly triageService: TriageService) {}

  @Public()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Submit a support message for background triage',
  })
  @ApiCreatedResponse({
    description: 'Message accepted for processing',
  })
  create(@Body() dto: CreateSupportMessageDto) {
    return this.triageService.accept(dto.message);
  }

  @Public()
  @Get(':id')
  getResult(@Param('id') id: string) {
    const result = this.triageService.findOne(id);

    if (!result) {
      throw new NotFoundException('Support message not found');
    }

    return result;
  }
}
