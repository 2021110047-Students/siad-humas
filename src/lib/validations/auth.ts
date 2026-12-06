import { z } from 'zod';

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, 'Masukkan email atau username minimal 3 karakter.'),
  password: z
    .string()
    .min(6, 'Password minimal 6 karakter.'),
});

export type LoginInput = z.infer<typeof loginSchema>;