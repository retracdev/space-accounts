import type { BetterAuthPlugin } from "better-auth";
import {
  APIError,
  createAuthEndpoint,
  getSessionFromCtx,
} from "better-auth/api";
import {
  ANSWER_MAX_LENGTH,
  isSecurityQuestion,
  normalizeAnswer,
} from "../shared/security-questions";
import { setPasswordReason, unlinkGoogleReason } from "./unlink-google";

type Context = Parameters<typeof getSessionFromCtx>[0];

async function requireSession(ctx: Context) {
  const session = await getSessionFromCtx(ctx);
  if (!session)
    throw new APIError("UNAUTHORIZED", {
      message: "Sign in again to continue.",
    });
  return session;
}

// Answers may later help prove who owns an account, so a session alone is not
// enough to change them: confirm the password, or a recent Google sign-in.
async function requireOwner(ctx: Context, password: unknown) {
  const session = await requireSession(ctx);
  const reason = (
    session.user as { actionRequiredReason?: string | null }
  ).actionRequiredReason;
  // These accounts can be signed in to by username alone until a password is set.
  if (reason === unlinkGoogleReason || reason === setPasswordReason)
    throw new APIError("FORBIDDEN", {
      message: "Set a password before changing your security questions.",
    });
  const accounts = await ctx.context.internalAdapter.findAccounts(
    session.user.id,
  );
  const hash = accounts.find((a) => a.providerId === "credential")?.password;
  if (hash) {
    if (
      typeof password !== "string" ||
      !password ||
      password.length > 128 ||
      !(await ctx.context.password.verify({ hash, password }))
    )
      throw new APIError("BAD_REQUEST", {
        message: "Your current password is incorrect.",
      });
  } else if (
    Date.now() - new Date(session.session.createdAt).getTime() >=
    ctx.context.sessionConfig.freshAge * 1000
  )
    throw new APIError("FORBIDDEN", {
      message: "Sign in again with Google to make this change.",
    });
  return session.user.id;
}

function questionId(body: { question?: unknown }) {
  if (!isSecurityQuestion(body.question))
    throw new APIError("BAD_REQUEST", {
      message: "Choose a security question.",
    });
  return body.question;
}

// Optional for now: nothing requires or checks these answers yet. Answers are
// hashed like passwords and never returned.
export function securityQuestions(db: D1Database) {
  return {
    id: "security-questions",
    endpoints: {
      listSecurityQuestions: createAuthEndpoint(
        "/security-questions",
        { method: "GET" },
        async (ctx) => {
          const session = await requireSession(ctx);
          const { results } = await db
            .prepare(
              "SELECT question, updated_at AS updatedAt FROM security_question WHERE user_id = ? ORDER BY created_at",
            )
            .bind(session.user.id)
            .all<{ question: string; updatedAt: number }>();
          return ctx.json({ questions: results });
        },
      ),
      saveSecurityQuestion: createAuthEndpoint(
        "/security-questions/save",
        { method: "POST" },
        async (ctx) => {
          const body = (ctx.body ?? {}) as Record<string, unknown>;
          const question = questionId(body);
          const raw = typeof body.answer === "string" ? body.answer : "";
          const answer =
            raw.length <= ANSWER_MAX_LENGTH ? normalizeAnswer(raw) : "";
          if (!answer)
            throw new APIError("BAD_REQUEST", {
              message: `Enter an answer of up to ${ANSWER_MAX_LENGTH} characters.`,
            });
          const userId = await requireOwner(ctx, body.password);
          const hash = await ctx.context.password.hash(answer);
          const now = Date.now();
          await db
            .prepare(
              "INSERT INTO security_question (user_id, question, answer_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (user_id, question) DO UPDATE SET answer_hash = excluded.answer_hash, updated_at = excluded.updated_at",
            )
            .bind(userId, question, hash, now, now)
            .run();
          return ctx.json({ status: true });
        },
      ),
      removeSecurityQuestion: createAuthEndpoint(
        "/security-questions/remove",
        { method: "POST" },
        async (ctx) => {
          const body = (ctx.body ?? {}) as Record<string, unknown>;
          const question = questionId(body);
          const userId = await requireOwner(ctx, body.password);
          await db
            .prepare(
              "DELETE FROM security_question WHERE user_id = ? AND question = ?",
            )
            .bind(userId, question)
            .run();
          return ctx.json({ status: true });
        },
      ),
    },
  } satisfies BetterAuthPlugin;
}
