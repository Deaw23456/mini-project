/* eslint-disable @typescript-eslint/no-require-imports */
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function main() {
  const students = [
    { full_student_id: '20230001', last_four: '0001', name: 'John Doe', email: 'john@example.com' },
    { full_student_id: '20230002', last_four: '0002', name: 'Jane Smith', email: 'jane@example.com' },
    { full_student_id: '20230003', last_four: '0003', name: 'Alice Johnson', email: 'alice@example.com' },
    { full_student_id: '20230004', last_four: '0004', name: 'Bob Brown', email: 'bob@example.com' },
    { full_student_id: '20230005', last_four: '0005', name: 'Charlie Davis', email: 'charlie@example.com' },
  ];

  console.log('Seeding students to Supabase...');
  for (const s of students) {
    const { error } = await supabase
      .from('students')
      .upsert(s, { onConflict: 'full_student_id' });
    
    if (error) {
      console.error(`Error seeding ${s.name}:`, error.message);
    } else {
      console.log(`Successfully seeded ${s.name}`);
    }
  }
  console.log('Seeding completed.');
}

main();
