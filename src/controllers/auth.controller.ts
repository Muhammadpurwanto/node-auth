import type { FastifyRequest, FastifyReply } from "fastify";
import { loginUser, refreshAccessToken, registerUser } from "../services/auth.service.js";
import { loginSchema, registerSchema } from "../schemas/auth.schema.js";

export async function registerHandler(request: FastifyRequest, reply: FastifyReply) {
  const parsed = registerSchema.parse(request.body);

  const result = await registerUser(parsed);
  return reply.send(result);
}


export async function loginHandler(request: FastifyRequest, reply: FastifyReply) {
  const parsed = loginSchema.parse(request.body);

  const result = await loginUser(parsed);
  return reply.send(result);
}

export async function refreshHandler(request: FastifyRequest, reply: FastifyReply) {
  const { refreshToken } = request.body as { refreshToken: string };

  const result = await refreshAccessToken(refreshToken);

  return reply.send(result);
}