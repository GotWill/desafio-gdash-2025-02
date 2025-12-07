import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

export type InsightsDocument = HydratedDocument<InsightsWeather>;

@Schema({
  timestamps: true,
})
export class InsightsWeather extends Document {
  @Prop({
    required: true,
  })
  start_date: string;

  @Prop({
    required: true,
  })
  end_date: string;

  @Prop({
    required: true,
  })
  insight_text: string;
}

export const InsightsSchema = SchemaFactory.createForClass(InsightsWeather);
