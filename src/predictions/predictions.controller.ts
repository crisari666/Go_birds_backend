import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  AuthenticatedRequest,
  GuestBearerGuard,
} from '../guest-auth/guards/guest-bearer.guard';
import { UsersService } from '../users/users.service';
import {
  CreatePredictionInput,
  Prediction,
  PredictionsService,
} from './predictions.service';

interface CreatePredictionBody {
  birdLabel: string;
  confidence: number;
  capturedAt: string;
}

interface SyncPredictionsBody {
  predictions: Array<{
    clientPredictionId: string;
    birdLabel: string;
    confidence: number;
    capturedAt: string;
  }>;
}

@ApiTags('predictions')
@ApiBearerAuth('guest-bearer')
@UseGuards(GuestBearerGuard)
@Controller('predictions')
export class PredictionsController {
  constructor(
    private readonly predictionsService: PredictionsService,
    private readonly usersService: UsersService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create online prediction for authenticated user' })
  create(@Req() req: AuthenticatedRequest, @Body() body: CreatePredictionBody): Prediction {
    const userId = this.requireAuthUserId(req);
    this.validateCreatePrediction(body);
    this.usersService.findById(userId);

    const payload: CreatePredictionInput = {
      userId,
      birdLabel: body.birdLabel,
      confidence: body.confidence,
      capturedAt: body.capturedAt,
      source: 'online',
    };
    return this.predictionsService.create(payload);
  }

  @Post('sync')
  @ApiOperation({ summary: 'Sync offline predictions for authenticated user' })
  @ApiResponse({
    status: 201,
    schema: {
      example: {
        inserted: 2,
        predictions: [],
      },
    },
  })
  sync(
    @Req() req: AuthenticatedRequest,
    @Body() body: SyncPredictionsBody,
  ): { inserted: number; predictions: Prediction[] } {
    const userId = this.requireAuthUserId(req);
    if (!Array.isArray(body?.predictions)) {
      throw new BadRequestException('predictions[] is required');
    }
    this.usersService.findById(userId);

    const synced = body.predictions.map((prediction) => {
      if (
        !prediction?.clientPredictionId ||
        !prediction?.birdLabel ||
        typeof prediction?.confidence !== 'number' ||
        !prediction?.capturedAt
      ) {
        throw new BadRequestException(
          'Each prediction needs clientPredictionId, birdLabel, confidence, and capturedAt',
        );
      }

      return this.predictionsService.create({
        userId,
        birdLabel: prediction.birdLabel,
        confidence: prediction.confidence,
        capturedAt: prediction.capturedAt,
        source: 'offline-sync',
        clientPredictionId: prediction.clientPredictionId,
      });
    });

    return {
      inserted: synced.length,
      predictions: synced,
    };
  }

  @Get('me')
  @ApiOperation({ summary: 'Get predictions for authenticated user' })
  findMine(@Req() req: AuthenticatedRequest): Prediction[] {
    const userId = this.requireAuthUserId(req);
    this.usersService.findById(userId);
    return this.predictionsService.findByUserId(userId);
  }

  private validateCreatePrediction(body: CreatePredictionBody): void {
    if (
      !body?.birdLabel ||
      typeof body?.confidence !== 'number' ||
      !body?.capturedAt
    ) {
      throw new BadRequestException('birdLabel, confidence, and capturedAt are required');
    }
  }

  private requireAuthUserId(req: AuthenticatedRequest): string {
    if (!req.authUserId) {
      throw new BadRequestException('Authenticated user id not found in request');
    }
    return req.authUserId;
  }
}
