import { pg as Pg } from "@coschedule/tm-data-server";

/**
 * Read-only view over the better-auth `user` table (created by the better-auth
 * CLI migration, not by this collection). Used to enrich comment rows with the
 * commenter's display name.
 */
const Users = new Pg({
  table: "user",
  postgres_url: process.env.DATABASE_URL,
});

Users.define({
  id: { type: "text", primary: true },
  name: { type: "text" },
});

export async function getUserNames(
  userIds: string[],
): Promise<Record<string, string>> {
  if (!userIds.length) {
    return {};
  }

  const rows: Array<{ id: string; name: string }> = await Users.read({
    id: userIds,
  });

  return rows.reduce<Record<string, string>>((names, row) => {
    names[row.id] = row.name;
    return names;
  }, {});
}
