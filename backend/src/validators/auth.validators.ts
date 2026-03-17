import { z } from "zod";

export const authValidators = {
  register: z.object({
    name: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(8)
  }),
  login: z.object({
    email: z.string().email(),
    password: z.string().min(1)
  }),
  refresh: z.object({
    refreshToken: z.string().min(1)
  }),
  logout: z.object({
    refreshToken: z.string().min(1)
  })
};

