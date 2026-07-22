import { fromNodeHeaders } from "better-auth/node";
import type { RestContext } from "@coschedule/tm-data-server";
import { auth } from "../utils/auth";

/**
 * tm-data-rest authorize callback. Resolves the better-auth session from the
 * request cookies and stashes it on the context for the before/after hooks.
 * Calling next(error) makes tm-data-rest respond 401 with { result: null, error }.
 */
export function authorizeSession(
  context: RestContext,
  next: (error?: unknown) => void,
): void {
  auth.api
    .getSession({ headers: fromNodeHeaders(context.req.headers) })
    .then((session) => {
      if (!session) {
        next("Unauthorized");
        return;
      }
      context.session = session;
      next();
    })
    .catch((err) => next(err));
}
