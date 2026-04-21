import type { FastifyInstance } from "fastify";
import { loginHandler, refreshHandler, registerHandler } from "../controllers/auth.controller.js";

export default async function authRoutes(app: FastifyInstance) {
  app.post("/register", registerHandler);
  app.post("/login", loginHandler);
  app.post("/refresh", refreshHandler);
}