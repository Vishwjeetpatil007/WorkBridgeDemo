-- ============================================================================
-- WorkBridge Phase 2: Seed Service Categories
-- Run this FOURTH (after 03_storage_buckets.sql) in Supabase Dashboard -> SQL Editor
-- ============================================================================

insert into public.service_categories (id, name, icon, description, starting_rate_inr, image_url)
values
  ('cat-electrician', 'Electrician', 'Zap', 'Home wiring, MCB boards, inverter setup, motor repairs, and fault diagnostics.', 350, 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80'),
  ('cat-plumber', 'Plumber', 'Wrench', 'Pipe fitting, borewell motor lines, bathroom fixtures, tank cleaning, and leak repair.', 300, 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=600&q=80'),
  ('cat-carpenter', 'Carpenter', 'Hammer', 'Custom doors, wooden furniture, kitchen cabinets, locks, and farm shed woodwork.', 450, 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80'),
  ('cat-welder', 'Welder', 'Flame', 'Iron gates, window grills, agricultural trolley repair, and steel truss fabrication.', 500, 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=600&q=80'),
  ('cat-fitter', 'Fitter', 'Cog', 'Industrial machinery assembly, pipeline alignment, pump fitting, and metal fabrication.', 450, 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80'),
  ('cat-painter', 'Painter', 'Paintbrush', 'Interior and exterior wall painting, waterproofing, texture coats, and wood polish.', 400, 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80'),
  ('cat-mechanic', 'Mechanic', 'Settings', 'Two-wheeler, car, tractor, and diesel water-pump servicing and roadside repair.', 350, 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=600&q=80'),
  ('cat-mason', 'Mason', 'BrickWall', 'Brickwork, plastering, tile laying, compound walls, and home renovation masonry.', 550, 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80'),
  ('cat-ac-technician', 'AC Technician', 'Wind', 'Split and window AC installation, gas refilling, deep jet servicing, and PCB repair.', 499, 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=600&q=80'),
  ('cat-other', 'Other', 'Briefcase', 'Solar panel installation, CCTV setup, RO water purifier service, and general helpers.', 300, 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=600&q=80')
on conflict (id) do update
set name = excluded.name,
    icon = excluded.icon,
    description = excluded.description,
    starting_rate_inr = excluded.starting_rate_inr,
    image_url = excluded.image_url;
