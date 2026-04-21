import Fastify from "fastify";
import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";

const app = Fastify({
  logger: true
});

// register routes
app.register(authRoutes, { prefix: "/api/auth" });
app.register(userRoutes, { prefix: "/api/user" });

export default app;