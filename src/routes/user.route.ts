import { FastifyInstance, FastifyRequest } from "fastify";
import { authMiddleware } from "../middleware/auth.middleware.js";

export default async function userRoutes(app: FastifyInstance) {
  app.get("/profile", { preHandler: authMiddleware }, async (request: FastifyRequest) => {
      return {
        message: "Protected route success",
        user: request.user
      };
    }
  );
}