/**
 * One-time migration: local Postgres + local image files  →  Supabase (DB + Storage).
 *
 * Copies every table from the local DB to Supabase, uploads each referenced
 * image file to the Supabase Storage bucket, and rewrites image URLs from
 * localhost to the Supabase public URL. Idempotent (upserts by id).
 *
 * Reads everything from env — NO secrets in this file:
 *   LOCAL_DATABASE_URL       postgres URL of your local dev DB (source)
 *   SUPABASE_DATABASE_URL    postgres URL of the Supabase DB   (target)
 *   SUPABASE_URL             https://<ref>.supabase.co
 *   SUPABASE_SERVICE_KEY     the service_role key (Storage write)
 *   SUPABASE_BUCKET          storage bucket name (default: uploads)
 *
 * Run from backend/:  node scripts/migrate-to-supabase.js
 */
const { PrismaClient } = require('@prisma/client');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const {
  LOCAL_DATABASE_URL, SUPABASE_DATABASE_URL,
  SUPABASE_URL, SUPABASE_SERVICE_KEY,
} = process.env;
const BUCKET = process.env.SUPABASE_BUCKET || 'uploads';

for (const [k, v] of Object.entries({ LOCAL_DATABASE_URL, SUPABASE_DATABASE_URL, SUPABASE_URL, SUPABASE_SERVICE_KEY })) {
  if (!v) { console.error(`Missing env: ${k}`); process.exit(1); }
}

const local = new PrismaClient({ datasources: { db: { url: LOCAL_DATABASE_URL } } });
const prod = new PrismaClient({ datasources: { db: { url: SUPABASE_DATABASE_URL } } });
const supa = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// Find local image files by filename across the folders uploads may live in.
const SEARCH_DIRS = [
  path.join(__dirname, '..', 'uploads'),
  path.join(__dirname, '..', '..', 'uploads'),
];
const fileMap = {};
for (const dir of SEARCH_DIRS) {
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) if (!fileMap[f]) fileMap[f] = path.join(dir, f);
}

const CT = { png: 'image/png', webp: 'image/webp', gif: 'image/gif', jpg: 'image/jpeg', jpeg: 'image/jpeg' };
const urlCache = {};
let uploaded = 0, missing = 0;

async function migrateUrl(url) {
  if (!url || typeof url !== 'string' || !url.includes('/uploads/')) return url; // remote/empty → leave
  if (urlCache[url]) return urlCache[url];
  const filename = url.split('/uploads/').pop().split('?')[0];
  const filePath = fileMap[filename];
  if (!filePath) { console.warn('   ! local file not found:', filename); missing++; return url; }
  const ext = path.extname(filename).slice(1).toLowerCase();
  const { error } = await supa.storage.from(BUCKET).upload(filename, fs.readFileSync(filePath), {
    contentType: CT[ext] || 'image/jpeg', upsert: true,
  });
  if (error && !/exists/i.test(error.message)) { console.warn('   ! upload failed:', filename, error.message); return url; }
  const publicUrl = supa.storage.from(BUCKET).getPublicUrl(filename).data.publicUrl;
  urlCache[url] = publicUrl; uploaded++;
  return publicUrl;
}
async function migrateArray(arr) {
  if (!Array.isArray(arr)) return arr;
  const out = []; for (const u of arr) out.push(await migrateUrl(u)); return out;
}

// model → { fields to migrate as single URL, fields to migrate as URL[] }
const IMG = {
  category:     { one: ['image'] },
  package:      { one: ['coverImage', 'bannerImage'], many: ['images'] },
  testimonial:  { one: ['avatar'] },
  blog:         { one: ['coverImage'] },
  galleryImage: { one: ['url'] },
  banner:       { one: ['image'] },
  siteSetting:  { one: ['ogImage'] },
  pageSeo:      { one: ['ogImage'] },
};

// FK-safe order. [prismaModel, whereKey]
const ORDER = [
  ['category', 'id'], ['package', 'id'], ['departure', 'id'], ['testimonial', 'id'],
  ['blog', 'id'], ['galleryImage', 'id'], ['banner', 'id'], ['siteSetting', 'id'],
  ['pageSeo', 'id'], ['booking', 'id'], ['appSetting', 'key'],
];
// autoincrement tables whose sequence must be bumped after inserting explicit ids
const SEQ_TABLES = ['Category', 'Package', 'Departure', 'Booking', 'Testimonial', 'Blog', 'GalleryImage', 'Banner', 'PageSeo'];

async function ensureBucket() {
  const { data } = await supa.storage.getBucket(BUCKET);
  if (!data) {
    const { error } = await supa.storage.createBucket(BUCKET, { public: true });
    if (error && !/exists/i.test(error.message)) throw new Error(`Cannot create bucket: ${error.message}`);
    console.log(`Created public bucket "${BUCKET}"`);
  }
}

async function main() {
  console.log(`Local files found: ${Object.keys(fileMap).length}`);
  await ensureBucket();

  for (const [model, whereKey] of ORDER) {
    const rows = await local[model].findMany();
    const cfg = IMG[model] || {};
    let n = 0;
    for (const row of rows) {
      for (const f of cfg.one || []) row[f] = await migrateUrl(row[f]);
      for (const f of cfg.many || []) row[f] = await migrateArray(row[f]);
      const key = row[whereKey];
      const { [whereKey]: _k, ...rest } = row;
      await prod[model].upsert({ where: { [whereKey]: key }, update: rest, create: row });
      n++;
    }
    console.log(`${model}: ${n}`);
  }

  // Bump sequences so future admin inserts don't collide with migrated ids.
  for (const t of SEQ_TABLES) {
    await prod.$executeRawUnsafe(
      `SELECT setval(pg_get_serial_sequence('"${t}"','id'), (SELECT COALESCE(MAX(id),0)+1 FROM "${t}"), false)`,
    );
  }

  console.log(`\nDone. Images uploaded: ${uploaded}, missing local files: ${missing}.`);
}

main()
  .catch((e) => { console.error('MIGRATION FAILED:', e); process.exit(1); })
  .finally(async () => { await local.$disconnect(); await prod.$disconnect(); });
