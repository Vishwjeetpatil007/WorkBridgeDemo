# WorkBridge Supabase Setup Guide

Run these SQL scripts **in order** inside your **Supabase Dashboard → SQL Editor**:

1. `01_schema.sql` — Creates all 14 tables, indexes, automatic rating/job/certificate triggers, the `handle_new_user()` signup trigger, and Realtime publications.
2. `02_rls_policies.sql` — Enables Row-Level Security (RLS) on every table and sets permissions for Customers, Workers, public visitors, and Admins.
3. `03_storage_buckets.sql` — Creates the `avatars`, `portfolios`, and `certificates` storage buckets and upload/view rules.
4. `04_seed_categories.sql` — Inserts the 10 WorkBridge trade categories.

## Creating Your First Admin Account (After Auth Integration)

Public signups are restricted to `customer` and `worker` roles for security. After you create an account through **Authentication → Users** (or sign up in the app), promote that user to Admin by running this in the SQL Editor (replace the email):

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```
