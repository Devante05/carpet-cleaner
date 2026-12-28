#!/usr/bin/env node
/**
 * Creates (or resets the password of) the owner's Supabase Auth user.
 *
 *   npm run create-owner -- --password "a-long-password"
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from the
 * environment, or from .env.local if those are not already set. Also ensures
 * the owner's email is listed in public.owners so row level security lets
 * them read and update bookings.
 *
 * If no password is provided, a strong random one is generated and printed.
 * The email defaults to OWNER_EMAIL, or williams.devante05@gmail.com.
 */

import { existsSync, readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

const DEFAULT_OWNER_EMAIL = "williams.devante05@gmail.com";

function loadEnvFile(path) {
  if (!existsSync(path)) return;
  const contents = readFileSync(path, "utf8");
  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

function parseArgs(argv) {
  const result = { email: null, password: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--email" && argv[i + 1]) result.email = argv[++i];
    else if (arg.startsWith("--email=")) result.email = arg.slice(8);
    else if (arg === "--password" && argv[i + 1]) result.password = argv[++i];
    else if (arg.startsWith("--password=")) result.password = arg.slice(11);
  }
  return result;
}

function generatePassword() {
  // 24 URL-safe characters, grouped for easier typing.
  const raw = randomBytes(18).toString("base64url");
  return `${raw.slice(0, 8)}-${raw.slice(8, 16)}-${raw.slice(16, 24)}`;
}

async function findUserByEmail(admin, email) {
  const perPage = 1000;
  for (let page = 1; page < 50; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const match = data.users.find(
      (user) => (user.email ?? "").toLowerCase() === email,
    );
    if (match) return match;
    if (data.users.length < perPage) return null;
  }
  return null;
}

async function main() {
  loadEnvFile(resolve(process.cwd(), ".env.local"));

  const args = parseArgs(process.argv.slice(2));
  const email = (
    args.email ??
    process.env.OWNER_EMAIL ??
    DEFAULT_OWNER_EMAIL
  )
    .trim()
    .toLowerCase();
  const generated = !args.password && !process.env.OWNER_PASSWORD;
  const password = args.password ?? process.env.OWNER_PASSWORD ?? generatePassword();

  if (password.length < 8) {
    console.error("Choose a password with at least 8 characters.");
    process.exit(1);
  }

  const url = (
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL
  )?.trim();
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY
  )?.trim();

  if (!url || !serviceKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n" +
        "Add them to .env.local (or the environment) and run this again.",
    );
    process.exit(1);
  }

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const existing = await findUserByEmail(admin, email);
  if (existing) {
    const { error } = await admin.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
    });
    if (error) throw error;
    console.log(`Updated password for existing owner user ${email}.`);
  } else {
    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) throw error;
    console.log(`Created owner user ${email}.`);
  }

  const { error: ownersError } = await admin
    .from("owners")
    .upsert({ email }, { onConflict: "email" });
  if (ownersError) {
    console.warn(
      `Warning: couldn't add ${email} to public.owners (${ownersError.message}). ` +
        "Add it in the SQL editor: insert into public.owners (email) values ('" +
        email +
        "') on conflict do nothing;",
    );
  } else {
    console.log(`Confirmed ${email} is listed in public.owners.`);
  }

  if (generated) {
    console.log("\nGenerated password (save it somewhere safe — it is not stored anywhere):");
    console.log(`  ${password}\n`);
  }
  console.log(`Sign in at /owner/login with ${email}.`);
}

main().catch((error) => {
  console.error("Failed to create the owner user:", error?.message ?? error);
  process.exit(1);
});
