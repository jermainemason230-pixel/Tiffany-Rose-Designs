-- ============================================================
-- Open the booking calendar from 1 week out to 3 weeks out.
-- Tiffany can change this at any time from Admin → Availability;
-- this migration only moves the stored default.
-- ============================================================

insert into public.settings (key, value, description)
values ('booking_window_days', '21', 'How many days in advance clients can book')
on conflict (key) do update set value = excluded.value;
