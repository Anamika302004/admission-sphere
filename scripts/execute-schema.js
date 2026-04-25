import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  db: { schema: 'public' }
});

async function executeSchema() {
  try {
    console.log('Reading SQL schema file...');
    const schema = fs.readFileSync('./scripts/01_create_schema.sql', 'utf-8');
    
    // Split by statements but preserve comments
    const statements = schema
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt && !stmt.startsWith('--'));

    console.log(`Found ${statements.length} SQL statements`);

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i] + ';';
      try {
        console.log(`Executing statement ${i + 1}/${statements.length}...`);
        const { error } = await supabase.rpc('execute_sql', { sql: stmt });
        if (error) {
          console.warn(`Statement ${i + 1} warning:`, error.message);
        }
      } catch (err) {
        console.warn(`Statement ${i + 1} error (continuing):`, err.message);
      }
    }

    console.log('✓ Schema execution completed');
  } catch (error) {
    console.error('Error executing schema:', error);
    process.exit(1);
  }
}

executeSchema();
