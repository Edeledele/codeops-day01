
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
  ApiParam,
  ApiResponse,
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
    schema: {
      example: {
        id: 'support-message-123',
        status: 'RECEIVED',
        message: 'Support message received',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Message validation failed.' })
  @ApiResponse({ status: 500, description: 'Support message could not be queued.' })
  create(@Body() dto: CreateSupportMessageDto) {
    return this.triageService.accept(dto.message);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get the processing result of a support message' })
  @ApiParam({ name: 'id', required: true, example: 'support-message-123' })
  @ApiResponse({ status: 200, description: 'Support message result returned.' })
  @ApiResponse({ status: 404, description: 'Support message not found.' })
  getResult(@Param('id') id: string) {
    const result = this.triageService.findOne(id);

    if (!result) {
      throw new NotFoundException('Support message not found');
    }

    return result;
  }
}
