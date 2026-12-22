# Database

The live Supabase project already has everything here. To build a **new** one, run these in the SQL Editor in order:

1. `migrations/0001_initial_schema.sql`: tables
2. `migrations/0002_auth_rls.sql`: accounts and access rules
3. Any later file in `migrations/`, in number order
4. `seed_missions.sql`: the default missions (added with the Mission and Activity module)
5. `link_accounts.sql`: one teacher with assigned students
6. `seed_teacher_demo.sql`: sample progress for the dashboard (optional)

After changing the live database, add a new numbered file to `migrations/` with the same SQL. Never edit a file that has already been run.
