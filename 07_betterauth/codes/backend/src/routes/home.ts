import type { FastifyPluginAsync } from "fastify";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../db/auth";

export const homeRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/", async () => {
    return { message: "Better Auth API — POST /api/auth/sign-in/email to login" };
  });

  // Protected route example: verify session server-side before returning data
  fastify.get("/api/me", async (request, reply) => {
    request.log.debug({ cookie: request.headers.cookie }, "[me] request cookies");

    const session = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });

    if (!session) {
      request.log.debug("[me] no valid session found");
      return reply.status(401).send({ error: "Unauthorized" });
    }

    request.log.debug({ userId: session.user.id, email: session.user.email }, "[me] session valid");
    return reply.send(session);
  });
};
