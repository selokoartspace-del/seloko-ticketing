-- ============================================================
-- Demo seed data. Run after migrations for local/dev testing.
-- ============================================================

insert into events (slug, title, description, category, venue, address, city, starts_at, ends_at, banner_url, organizer, status, is_featured)
values
  (
    'jazz-under-the-stars',
    'Jazz Under The Stars',
    'Malam jazz intim di bawah langit terbuka bersama musisi terbaik tanah air.',
    'Music',
    'Seloko Open Air',
    'Jl. Seni No. 1',
    'Jakarta',
    now() + interval '14 days',
    now() + interval '14 days' + interval '4 hours',
    'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1600',
    'Seloko Artspace',
    'published',
    true
  ),
  (
    'kontemporer-art-expo',
    'Kontemporer Art Expo',
    'Pameran seni rupa kontemporer dari 30+ seniman muda.',
    'Exhibition',
    'Seloko Gallery Hall',
    'Jl. Seni No. 1',
    'Jakarta',
    now() + interval '30 days',
    now() + interval '33 days',
    'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=1600',
    'Seloko Artspace',
    'published',
    true
  ),
  (
    'teater-malam-puisi',
    'Teater: Malam Puisi',
    'Pertunjukan teater dan pembacaan puisi yang menggetarkan jiwa.',
    'Theatre',
    'Seloko Black Box',
    'Jl. Seni No. 1',
    'Bandung',
    now() + interval '7 days',
    now() + interval '7 days' + interval '3 hours',
    'https://images.unsplash.com/photo-1503095396549-807759245b35?w=1600',
    'Seloko Artspace',
    'published',
    false
  )
on conflict (slug) do nothing;

insert into ticket_types (event_id, name, description, price, quota, max_per_order)
select e.id, t.name, t.description, t.price, t.quota, t.max_per_order
from events e
cross join (values
  ('Presale', 'Harga khusus presale, terbatas.', 75000, 100, 5),
  ('Regular', 'Tiket reguler.', 125000, 300, 6),
  ('VIP', 'Akses VIP + merchandise.', 350000, 50, 4)
) as t(name, description, price, quota, max_per_order)
where e.slug in ('jazz-under-the-stars', 'kontemporer-art-expo', 'teater-malam-puisi')
on conflict do nothing;
