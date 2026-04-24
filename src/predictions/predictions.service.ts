import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

export interface Prediction {
  id: string;
  userId: string;
  birdLabel: string;
  confidence: number;
  capturedAt: string;
  createdAt: string;
  source: 'online' | 'offline-sync';
  clientPredictionId?: string;
}

export interface CreatePredictionInput {
  userId: string;
  birdLabel: string;
  confidence: number;
  capturedAt: string;
  source: 'online' | 'offline-sync';
  clientPredictionId?: string;
}

@Injectable()
export class PredictionsService {
  private readonly predictions: Prediction[] = [];

  create(input: CreatePredictionInput): Prediction {
    const prediction: Prediction = {
      id: randomUUID(),
      userId: input.userId,
      birdLabel: input.birdLabel,
      confidence: input.confidence,
      capturedAt: input.capturedAt,
      source: input.source,
      clientPredictionId: input.clientPredictionId,
      createdAt: new Date().toISOString(),
    };

    this.predictions.push(prediction);
    return prediction;
  }

  findByUserId(userId: string): Prediction[] {
    return this.predictions.filter((prediction) => prediction.userId === userId);
  }
}
