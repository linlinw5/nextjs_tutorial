import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import jwt from "jsonwebtoken";
import { USERS } from "../data/users";

const ACCESS_SECRET = "access-secret-change-in-prod";
const REFRESH_SECRET = "refresh-secret-change-in-prod";

// ── Schemas ──────────────────────────────────────────────────────────────────

const LoginBody = {
  type: "object",
  required: ["username", "password"],
  properties: {
    username: { type: "string" },
    password: { type: "string" },
  },
} as const;

const MessageResponse = {
  type: "object",
  properties: {
    message: { type: "string" },
  },
} as const;

const ErrorResponse = {
  type: "object",
  properties: {
    error: { type: "string" },
  },
} as const;

const MeResponse = {
  type: "object",
  properties: {
    id: { type: "number" },
    username: { type: "string" },
  },
} as const;

const Unauthorized = { description: "Unauthorized", ...ErrorResponse };

// ── Helpers ──────────────────────────────────────────────────────────────────

function logRequestCookies(request: FastifyRequest) {
  request.log.debug({ cookies: request.cookies }, "[request] cookies");
}

function issueTokens(reply: FastifyReply, userId: number) {
  const accessToken = jwt.sign({ userId }, ACCESS_SECRET, { expiresIn: "30s" });
  const refreshToken = jwt.sign({ userId }, REFRESH_SECRET, { expiresIn: "180s" });

  reply.log.debug({ userId, access_token: accessToken, refresh_token: refreshToken }, "[cookie] setting auth cookies");

  reply
    .setCookie("access_token", accessToken, { httpOnly: true, sameSite: "lax", maxAge: 30 })
    .setCookie("refresh_token", refreshToken, { httpOnly: true, sameSite: "lax", maxAge: 180 });
}

// ── Routes ───────────────────────────────────────────────────────────────────

export const authRoutes: FastifyPluginAsync = async (fastify) => {
  // POST /auth/login
  fastify.post("/auth/login", {
    schema: {
      tags: ["Auth"],
      summary: "Login with username and password",
      body: LoginBody,
      response: {
        200: { description: "Login successful", ...MessageResponse },
        401: Unauthorized,
      },
    },
    handler: async (request, reply) => {
      const { username, password } = request.body as { username: string; password: string };
      request.log.debug({ username }, "[login] attempt");

      const user = USERS.find((u) => u.username === username && u.password === password);
      if (!user) {
        request.log.debug({ username }, "[login] failed — invalid credentials");
        return reply.status(401).send({ error: "Invalid credentials" });
      }

      issueTokens(reply, user.id);
      request.log.debug({ userId: user.id, username }, "[login] success");
      return { message: "Login successful" };
    },
  });

  // POST /auth/refresh — use refresh token to get new token pair
  fastify.post("/auth/refresh", {
    schema: {
      tags: ["Auth"],
      summary: "Refresh access token using refresh_token cookie",
      response: {
        200: { description: "Tokens refreshed", ...MessageResponse },
        401: Unauthorized,
      },
    },
    handler: async (request, reply) => {
      logRequestCookies(request);

      const token = request.cookies.refresh_token;
      if (!token) {
        request.log.debug("[refresh] no refresh_token cookie");
        return reply.status(401).send({ error: "No refresh token" });
      }

      try {
        const { userId } = jwt.verify(token, REFRESH_SECRET) as { userId: number };
        request.log.debug({ userId }, "[refresh] token valid, issuing new pair");
        issueTokens(reply, userId);
        return { message: "Tokens refreshed" };
      } catch {
        request.log.debug("[refresh] token invalid or expired");
        return reply.status(401).send({ error: "Invalid refresh token" });
      }
    },
  });

  // POST /auth/logout
  fastify.post("/auth/logout", {
    schema: {
      tags: ["Auth"],
      summary: "Clear auth cookies",
      response: {
        200: { description: "Logged out", ...MessageResponse },
      },
    },
    handler: async (request, reply) => {
      logRequestCookies(request);
      reply.clearCookie("access_token").clearCookie("refresh_token");
      request.log.debug("[logout] auth cookies cleared");
      return { message: "Logged out" };
    },
  });

  // GET /auth/me — protected route
  fastify.get("/auth/me", {
    schema: {
      tags: ["Auth"],
      summary: "Get current user from access_token cookie",
      response: {
        200: { description: "Current user", ...MeResponse },
        401: Unauthorized,
      },
    },
    handler: async (request, reply) => {
      logRequestCookies(request);

      const token = request.cookies.access_token;
      if (!token) {
        request.log.debug("[me] no access_token cookie");
        return reply.status(401).send({ error: "Unauthorized" });
      }

      try {
        const result = jwt.verify(token, ACCESS_SECRET) as { userId: number; iat: number; exp: number };
        request.log.debug({ userId: result.userId, exp: new Date(result.exp * 1000).toISOString() }, "[me] token valid");
        const user = USERS.find((u) => u.id === result.userId);
        return { id: user!.id, username: user!.username };
      } catch {
        request.log.debug("[me] access token expired or invalid");
        return reply.status(401).send({ error: "Access token expired or invalid" });
      }
    },
  });
};
