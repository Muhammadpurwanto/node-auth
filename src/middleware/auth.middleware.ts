import { FastifyRequest, FastifyReply } from "fastify";
import jwt from "jsonwebtoken";
import {prisma} from "../utils/prisma.js";

export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  try {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.status(401).send({
        message: "Unauthorized"
      });
    }

    const token = authHeader.split(" ")[1];

    // 1. cek blacklist
    const blacklisted = await prisma.blacklistToken.findUnique({
      where: { token }
    });

    if (blacklisted) {
      return reply.status(401).send({
        message: "Token is blacklisted"
      });
    }

    // 2. verifikasi token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET as string) as { userId: number };
    console.log("Decoded token:", decoded);

    // 3. inject user ke request
    request.user = decoded;

  } catch (error) {
    return reply.status(401).send({
      message: "Invalid or expired token"
    });
  }
}