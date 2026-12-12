/**
 * Starts a real PostgreSQL server with no system install and no root.
 * Data lives in backend/.pgdata and survives restarts.
 *
 *   npm run db:start
 *
 * Any other PostgreSQL works too: set DATABASE_URL and skip this script.
 */
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import EmbeddedPostgres from 'embedded-postgres'
import 'dotenv/config'

const dataDir = resolve(process.cwd(), '.pgdata')
const port = Number(process.env.PG_PORT ?? 5432)
const user = process.env.PG_USER ?? 'orbit'
const password = process.env.PG_PASSWORD ?? 'orbit'
const database = process.env.PG_DATABASE ?? 'orbit'

const fresh = !existsSync(dataDir)
const pg = new EmbeddedPostgres({ databaseDir: dataDir, user, password, port, persistent: true })

if (fresh) {
  console.log('Initialising a new PostgreSQL data directory…')
  await pg.initialise()
}

await pg.start()

try {
  await pg.createDatabase(database)
  console.log(`Created database "${database}".`)
} catch {
  // Already exists: fine, this script is restart-safe.
}

console.log(`PostgreSQL is ready on port ${port}.`)
console.log(`DATABASE_URL="postgresql://${user}:${password}@localhost:${port}/${database}?schema=public"`)
console.log('Press Ctrl+C to stop.')

async function shutdown() {
  console.log('\nStopping PostgreSQL…')
  await pg.stop()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

// Keep the process alive while the server runs.
setInterval(() => {}, 1 << 30)
