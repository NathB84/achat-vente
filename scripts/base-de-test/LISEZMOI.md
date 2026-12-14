Base de test locale pour `scripts/parcours.mjs` (Linux) : PostgreSQL 16 + PostgREST + `passerelle.mjs` (imite Supabase sur le port 54321).
1. Créer une base `av`, y passer `stubs.sql` puis `../../supabase/schema.sql`.
2. Lancer `postgrest pgrst.conf`, puis `npm i ws` et `node passerelle.mjs` (REST, comptes et présence en temps réel).
3. `AV_TEST=1 npx electron-vite build && node scripts/parcours.mjs http://127.0.0.1:54321 <clé anon signée avec le secret de pgrst.conf> captures`
