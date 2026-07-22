import { rest as Rest } from "@coschedule/tm-data-server";
import { authorizeSession } from "./authorize";
import { getUserNames } from "./users";

const Comments = new Rest(
  { route: "/api/comments" },
  {
    table: "comment",
    postgres_url: process.env.DATABASE_URL,
    timestamps: true,
  },
);

Comments.db.define({
  id: { type: "serial", primary: true },
  gif_id: { type: "text", null: false },
  user_id: { type: "text", null: false },
  comment: { type: "text", null: false },
});

Comments.db.defineIndexes([{ fields: ["gif_id"] }]);

// Every route requires an authenticated session.
Comments.authorize(authorizeSession);

// New comments always belong to the caller.
Comments.before("create", (context, next) => {
  context.req.body = context.req.body || {};
  context.req.body.user_id = context.session!.user.id;
  next();
});

// Callers may only edit/delete their own comments, and may never reassign
// ownership or move a comment to another gif. tm-data-rest builds the WHERE
// clause from the URL :id AND this filter, so ownership is enforced in SQL.
Comments.before(["update", "delete"], (context, next) => {
  context.req.query.filter = JSON.stringify({
    user_id: context.session!.user.id,
  });
  if (context.req.body) {
    delete context.req.body.user_id;
    delete context.req.body.gif_id;
  }
  next();
});

// Enrich read results with the commenter's display name.
Comments.after("read", (context, next) => {
  const rows = (context.result as Array<Record<string, unknown>>) || [];
  if (!rows.length) {
    next();
    return;
  }

  const userIds = [...new Set(rows.map((row) => String(row.user_id)))];
  getUserNames(userIds)
    .then((namesById) => {
      rows.forEach((row) => {
        row.user_name = namesById[String(row.user_id)] ?? null;
      });
      next();
    })
    .catch((err) => next(err));
});

export default Comments;
