import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod"

export const env = createEnv({
  server: {
    AUTH_SECRET: z.string().min(1),
    AUTH_URL: z.string().url(),
    HYDRA_CLIENT_ID: z.string().min(1),
    HYDRA_CLIENT_SECRET: z.string().min(1),
    HYDRA_INTERNAL_URL: z.string().url(),
    BACKEND_URL: z.string().url(),
  },
  client: {},
  runtimeEnv: {
    AUTH_SECRET: process.env.AUTH_SECRET,
    AUTH_URL: process.env.AUTH_URL,
    HYDRA_CLIENT_ID: process.env.HYDRA_CLIENT_ID,
    HYDRA_CLIENT_SECRET: process.env.HYDRA_CLIENT_SECRET,
    HYDRA_INTERNAL_URL: process.env.HYDRA_INTERNAL_URL,
    BACKEND_URL: process.env.BACKEND_URL,
  },
})
