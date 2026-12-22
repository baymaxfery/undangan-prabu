import { existsSync } from 'node:fs';
if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !URL.canParse(url) || new URL(url).protocol !== 'https:' || !key) {
  throw new Error('Isi NEXT_PUBLIC_SUPABASE_URL (HTTPS) dan NEXT_PUBLIC_SUPABASE_ANON_KEY sebelum deploy.');
}
if (!key.startsWith('sb_publishable_')) {
  const payload = key.split('.')[1];
  if (!payload || JSON.parse(Buffer.from(payload, 'base64url').toString()).role !== 'anon') {
    throw new Error('Hanya gunakan kunci publik publishable atau anon.');
  }
}
