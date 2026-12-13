import { z } from 'zod';

export const TaskInput = z.object({
  title: z.string().trim().min(1, 'El sector de Caracas es obligatorio'),
  temperature: z.number().min(5).max(45).default(24),
  humidity: z.number().int().min(0).max(100).default(70),
  aqi: z.number().int().min(0).max(500).default(42),
  condition: z.string().trim().default('Parcialmente nublado'),
  done: z.boolean().default(false),
});

export type TaskInput = z.infer<typeof TaskInput>;

export type Task = {
  id: number;
  title: string;
  temperature: number;
  humidity: number;
  aqi: number;
  condition: string;
  done: boolean;
  createdAt: string;
};