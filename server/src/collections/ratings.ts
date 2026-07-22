import { rest as Rest } from "@coschedule/tm-data-server";
import { authorizeSession } from "./authorize";

const Ratings = new Rest(
  { route: "/api/ratings" },
  {
    table: "rating",
    postgres_url: process.env.DATABASE_URL,
    timestamps: true,
  },
);

Ratings.db.define({
  id: { type: "serial", primary: true },
  gif_id: { type: "text", null: false },
  user_id: { type: "text", null: false },
  rating: { type: "int", null: false },
});

// One rating per user per gif.
Ratings.db.defineIndexes([{ fields: ["user_id", "gif_id"], unique: true }]);

Ratings.authorize(authorizeSession);

// Ratings are private: a caller only ever sees their own.
Ratings.before("read", (context, next) => {
  const filter = context.req.query.filter
    ? JSON.parse(context.req.query.filter)
    : {};
  filter.user_id = context.session!.user.id;
  context.req.query.filter = JSON.stringify(filter);
  next();
});

Ratings.before("create", (context, next) => {
  context.req.body = context.req.body || {};
  context.req.body.user_id = context.session!.user.id;
  next();
});

Ratings.before(["update", "delete"], (context, next) => {
  context.req.query.filter = JSON.stringify({
    user_id: context.session!.user.id,
  });
  if (context.req.body) {
    delete context.req.body.user_id;
    delete context.req.body.gif_id;
  }
  next();
});

export default Ratings;
