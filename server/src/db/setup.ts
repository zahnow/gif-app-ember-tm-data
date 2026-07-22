import "dotenv/config";
import Comments from "../collections/comments";
import Ratings from "../collections/ratings";

/**
 * One-off schema provisioning for the tm-data collections. The better-auth
 * tables are created separately by `npx @better-auth/cli migrate`.
 * Run with: pnpm --filter server db:setup
 */
async function setup(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set.");
  }

  await Comments.db.createTableAndIndexes();
  await Ratings.db.createTableAndIndexes();

  console.log("tm-data tables (comment, rating) created.");
  process.exit(0);
}

setup().catch((err) => {
  console.error("db:setup failed:", err);
  process.exit(1);
});
