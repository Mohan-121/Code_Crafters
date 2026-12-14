import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "briefready.db");

let dbInstance: DatabaseSync | null = null;

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      preferred_tone TEXT NOT NULL DEFAULT 'friendly',
      preferred_theme TEXT NOT NULL DEFAULT 'light',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS briefs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      project_type TEXT NOT NULL DEFAULT 'General Web Project',
      source_text TEXT NOT NULL,
      analysis_json TEXT,
      timeline_json TEXT,
      readiness_score INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'draft',
      share_token TEXT UNIQUE,
      client_name TEXT NOT NULL DEFAULT '',
      client_company TEXT NOT NULL DEFAULT '',
      target_budget TEXT NOT NULL DEFAULT '',
      approved_by TEXT,
      approved_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_briefs_user_id ON briefs(user_id);
    CREATE INDEX IF NOT EXISTS idx_briefs_share_token ON briefs(share_token);

    CREATE TABLE IF NOT EXISTS brief_notes (
      id TEXT PRIMARY KEY,
      brief_id TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
      author_name TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_brief_notes_brief_id ON brief_notes(brief_id);

    CREATE TABLE IF NOT EXISTS brief_events (
      id TEXT PRIMARY KEY,
      brief_id TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
      event_type TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_brief_events_brief_id ON brief_events(brief_id);

    CREATE TABLE IF NOT EXISTS client_responses (
      id TEXT PRIMARY KEY,
      brief_id TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
      client_name TEXT NOT NULL,
      answers_json TEXT NOT NULL,
      merged INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_client_responses_brief_id ON client_responses(brief_id);

    CREATE TABLE IF NOT EXISTS templates (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      project_type TEXT NOT NULL,
      description TEXT NOT NULL,
      source_text TEXT NOT NULL,
      is_system INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);

  const cols = db
    .prepare("PRAGMA table_info(briefs)")
    .all() as Array<{ name: string }>;
  const colNames = new Set(cols.map((c) => c.name));
  const migrations: Array<[string, string]> = [
    ["client_name", "ALTER TABLE briefs ADD COLUMN client_name TEXT NOT NULL DEFAULT ''"],
    ["client_company", "ALTER TABLE briefs ADD COLUMN client_company TEXT NOT NULL DEFAULT ''"],
    ["target_budget", "ALTER TABLE briefs ADD COLUMN target_budget TEXT NOT NULL DEFAULT ''"],
    ["approved_by", "ALTER TABLE briefs ADD COLUMN approved_by TEXT"],
    ["approved_at", "ALTER TABLE briefs ADD COLUMN approved_at TEXT"],
  ];
  for (const [col, sql] of migrations) {
    if (!colNames.has(col)) {
      db.exec(sql);
    }
  }

  const briefExtraCols: Array<[string, string]> = [
    ["estimate_json", "ALTER TABLE briefs ADD COLUMN estimate_json TEXT"],
  ];
  for (const [col, sql] of briefExtraCols) {
    if (!colNames.has(col)) {
      db.exec(sql);
    }
  }

  const userCols = db
    .prepare("PRAGMA table_info(users)")
    .all() as Array<{ name: string }>;
  const userColNames = new Set(userCols.map((c) => c.name));
  const userMigrations: Array<[string, string]> = [
    ["preferred_palette", "ALTER TABLE users ADD COLUMN preferred_palette TEXT NOT NULL DEFAULT 'ocean'"],
    ["agency_name", "ALTER TABLE users ADD COLUMN agency_name TEXT NOT NULL DEFAULT ''"],
    ["agency_tagline", "ALTER TABLE users ADD COLUMN agency_tagline TEXT NOT NULL DEFAULT ''"],
  ];
  for (const [col, sql] of userMigrations) {
    if (!userColNames.has(col)) {
      db.exec(sql);
    }
  }

  const countRow = db
    .prepare("SELECT COUNT(*) as cnt FROM templates WHERE is_system = 1")
    .get() as { cnt: number };

  if (countRow.cnt === 0) {
    const insert = db.prepare(`
      INSERT INTO templates (id, user_id, title, project_type, description, source_text, is_system, created_at)
      VALUES (?, NULL, ?, ?, ?, ?, 1, ?)
    `);
    const now = new Date().toISOString();
    const systemTemplates = [
      {
        id: "tpl-saas-mvp",
        title: "SaaS MVP Discovery Request",
        project_type: "Web App",
        description: "Multi-tenant SaaS dashboard with auth, billing, and role-based access.",
        source_text:
          "Hi team! We want to build a B2B SaaS web app for tracking warehouse inventory. Users should sign up with email/password, invite team members, and view a live stock dashboard. We need Stripe subscriptions (Free & Pro tiers) and CSV export. Target launch is in 6 weeks, budget around $8k. We already have a Figma logo, but need you to design the UI and set up hosting on Vercel.",
      },
      {
        id: "tpl-ecommerce-launch",
        title: "D2C E-Commerce Storefront",
        project_type: "E-Commerce",
        description: "Online store with product variants, cart, checkout, and order tracking.",
        source_text:
          "We are launching an organic skincare brand and need a modern e-commerce website. Around 25 products with size variants, customer accounts, discount codes, and Razorpay/Stripe checkout. Needs to be super fast on mobile and SEO friendly. We will provide product photos and descriptions next week. Need it live before Diwali.",
      },
      {
        id: "tpl-agency-redesign",
        title: "Corporate Website Redesign",
        project_type: "UI Redesign",
        description: "Refreshing an outdated marketing site with clearer messaging and lead capture.",
        source_text:
          "Our current consulting website looks outdated and doesn't convert visitors. We want a clean redesign of Home, About, Services, Case Studies, and Contact pages. Need a Calendly booking embed and a blog we can update ourselves. Copy is mostly ready from our old site, just needs polishing. Timeline is flexible, maybe 3-4 weeks.",
      },
      {
        id: "tpl-hinglish-chat",
        title: "Hinglish WhatsApp Client Thread",
        project_type: "Marketing Site",
        description: "Test multilingual & informal chat parsing with missing budget/scope details.",
        source_text:
          "Bhai ek clean website chahiye for our fitness studio in Pune. Home page, trainer profiles, pricing plans aur WhatsApp booking button hona chahiye. Mobile pe fast khulna chahiye aur Google Maps bhi embed karna hai. Photos hum bhej denge, bas jaldi start karna hai next Monday tak.",
      },
    ];

    for (const tpl of systemTemplates) {
      insert.run(
        tpl.id,
        tpl.title,
        tpl.project_type,
        tpl.description,
        tpl.source_text,
        now
      );
    }
  }
}

export function logBriefEvent(
  db: DatabaseSync,
  briefId: string,
  eventType: string,
  message: string
) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  db.prepare(
    "INSERT INTO brief_events (id, brief_id, event_type, message, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(id, briefId, eventType, message, new Date().toISOString());
}

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    mkdirSync(DATA_DIR, { recursive: true });
    dbInstance = new DatabaseSync(DB_PATH);
    initSchema(dbInstance);
  }
  return dbInstance;
}
