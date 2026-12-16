import type { AdminScope } from "@/types";

export const demoAccountsEnabled =
  process.env.DEMO_ACCOUNTS_ENABLED !== "false";

export const demoCredentials = {
  Member: { email: "grace@deeperlife.uk", password: "Member123!" },
  "Local Church Administrator": {
    email: "local.admin@deeperlife.uk",
    password: "Local123!",
  },
  "Regional Administrator": {
    email: "regional.admin@deeperlife.uk",
    password: "Regional123!",
  },
  "National Administrator": {
    email: "national.admin@deeperlife.uk",
    password: "National123!",
  },
} satisfies Record<"Member" | AdminScope, { email: string; password: string }>;
