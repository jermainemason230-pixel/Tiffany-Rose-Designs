-- ============================================================
-- Seed Data — Tiffany Rose Designs
-- ============================================================

-- Weekly availability template (Mon=1 through Fri=5, Sun=0, Sat=6 closed)
insert into public.availability_template (day_of_week, open_time, close_time, active) values
  (0, '10:00', '17:00', true),   -- Sunday: open
  (1, '10:00', '17:00', true),   -- Monday: open
  (2, '10:00', '17:00', true),   -- Tuesday: open
  (3, '10:00', '17:00', true),   -- Wednesday: open
  (4, '10:00', '17:00', true),   -- Thursday: open
  (5, '10:00', '17:00', true),   -- Friday: open
  (6, '10:00', '17:00', false)   -- Saturday: closed
on conflict (day_of_week) do nothing;

-- Services
insert into public.services (category, name, description, duration_min, price_base, price_is_starting, deposit_pct, is_addon, active) values
  -- Haircuts
  ('haircuts', 'Women''s Haircut', 'Customized cut tailored to face shape, texture, and lifestyle. Includes shampoo and professional blowout.', 60, 65, false, 10, false, true),
  ('haircuts', 'Men''s Grooming Cut', 'Tailored haircut with refreshing shampoo and condition.', 45, 50, false, 10, false, true),
  -- Add-on
  ('haircuts', 'Customized Scalp & Deep Conditioning Treatment', 'Targeted treatment for scalp health, damage repair, and moisture. Attaches to any hair service.', 15, 20, false, 0, true, true),
  -- Color
  ('color', 'Root Touch-Up', 'Targets up to an inch of new growth. Includes processing and blowout.', 120, 95, true, 10, false, true),
  ('color', 'Full Color Application', 'Single-process all-over color, roots to ends. Final pricing based on length/density.', 120, 135, true, 10, false, true),
  ('color', 'Gloss & Toning Treatment', 'Neutralizes brass and adds high-gloss shine. Includes processing and blowout.', 120, 65, false, 10, false, true),
  ('color', 'Partial Highlight', 'Dimension at the crown and face-framing. Duration confirmed at consultation.', 150, 145, true, 10, false, true),
  ('color', 'Full Highlight', 'All-over blonding and multi-dimensional foiling. Duration confirmed at consultation.', 210, 200, true, 10, false, true),
  ('color', 'Balayage / Ombré Hand Painting', 'Freehand painting and foiling for lived-in dimension or melted ombré. Duration confirmed at consultation.', 240, 300, true, 10, false, true),
  -- Styling
  ('styling', 'Classic Formal Updo', 'Event, wedding, or prom updo built to last all night.', 60, 100, true, 10, false, true),
  ('styling', 'Luxury Custom Updo (with extension placement)', 'Includes placement and styling of client-provided clip-in extensions. Extensions not included.', 90, 135, false, 10, false, true),
  ('styling', 'Natural Hair 2 Braids', 'Two Dutch or French braids on natural hair.', 45, 50, false, 10, false, true),
  ('styling', 'Pop Smoke Braids', 'Stitch-braided look with signature center part.', 120, 80, false, 10, false, true),
  ('styling', '4–6 Cornrows', 'Precision straight-back cornrows.', 60, 90, false, 10, false, true),
  -- Waxing
  ('waxing', 'Signature Brow Sculpting', 'Waxing and trimming to shape and define brows.', 15, 20, false, 10, false, true),
  ('waxing', 'Smooth Lip Wax', 'Gentle upper-lip waxing.', 5, 10, false, 10, false, true),
  ('waxing', 'The Facial Waxing Duo', 'Brow sculpting and lip wax combined.', 20, 30, false, 10, false, true),
  -- Makeup
  ('makeup', 'Signature Makeup Service', 'Camera-ready custom makeup with complexion prep, eyeshadow design, and optional false lashes.', 120, 150, false, 10, false, true),
  ('makeup', 'The Full Glam Photo Package', 'Premium makeup application plus a private 30-minute in-studio photography session.', 150, 250, false, 10, false, true);

-- Placeholder products
insert into public.products (name, description, price, stock, kind, shipping_eligible, active) values
  ('Olaplex No. 3 Hair Perfector', 'At-home treatment that reduces breakage and strengthens hair from within.', 30.00, 10, 'haircare', true, true),
  ('Kenra Platinum Silkening Mist', 'Lightweight, multi-benefit spray for frizz control and shine.', 28.00, 8, 'haircare', true, true),
  ('Moroccanoil Treatment', 'The iconic argan oil treatment for all hair types — smooths and shines.', 44.00, 5, 'haircare', true, true);

-- Placeholder gift card "products" (virtual — handled separately via GiftCardPurchase)
insert into public.products (name, description, price, stock, kind, shipping_eligible, active) values
  ('Gift Card — $25', 'Give the gift of a luxury beauty experience. Redeemable for any service or product.', 25.00, 9999, 'gift_card', false, true),
  ('Gift Card — $50', 'Give the gift of a luxury beauty experience. Redeemable for any service or product.', 50.00, 9999, 'gift_card', false, true),
  ('Gift Card — $100', 'Give the gift of a luxury beauty experience. Redeemable for any service or product.', 100.00, 9999, 'gift_card', false, true);

-- Placeholder testimonials
insert into public.testimonials (author, body, source, featured) values
  ('Sarah M.', 'I walked in feeling like myself and walked out feeling like a goddess. Tiffany has magic hands — my balayage is exactly the lived-in blonde I''d been chasing for years. I will never go anywhere else.', 'Facebook Review', true),
  ('Jessica T.', 'The studio is absolutely stunning and the experience felt so personal and luxurious. My updo for my daughter''s wedding turned out beyond my wildest dreams. Every guest asked who did my hair!', 'Facebook Review', true),
  ('Mia R.', 'I came in for a full glam photo package and the photos are literally some of my favorite images of myself ever. Tiffany has such a gifted eye — for makeup AND for the camera. Worth every single penny.', 'Facebook Review', true);

-- Settings
insert into public.settings (key, value, description) values
  ('min_notice_hours', '24', 'Minimum notice required for bookings in hours'),
  ('buffer_min', '60', 'Buffer time after each appointment in minutes'),
  ('booking_window_days', '7', 'How many days in advance clients can book'),
  ('shipping_fee', '8', 'Flat shipping fee for retail orders in dollars');
