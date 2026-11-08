-- Local development seed. Safe to re-run (fixed ids + ON CONFLICT).
INSERT INTO users (id, phone, name, role, verified_at, created_at)
VALUES ('seed-dealer-1', '+919800000001', 'SP Road Gadgets', 'dealer', unixepoch(), unixepoch())
ON CONFLICT(phone) DO NOTHING;

INSERT INTO users (id, phone, name, role, verified_at, created_at)
VALUES ('seed-seller-1', '+919800000002', 'Arjun Rao', 'seller', unixepoch(), unixepoch())
ON CONFLICT(phone) DO NOTHING;

INSERT INTO dealers (id, user_id, slug, shop_name, address, city, area, verified_at, created_at)
VALUES ('seed-dealer-profile-1', 'seed-dealer-1', 'sp-road-gadgets', 'SP Road Gadgets', 'Shop 12, SP Road', 'Bangalore', 'SP Road', unixepoch(), unixepoch())
ON CONFLICT(slug) DO NOTHING;

INSERT INTO listings (id, seller_id, title, category, model, storage, color, condition, price, description, city, area, battery_health, activation_lock_free, has_bill, has_warranty, status, created_at, updated_at)
VALUES
  ('seed-listing-1', 'seed-dealer-1', 'iPhone 15 Pro 256GB Natural Titanium', 'iphones', 'iPhone 15 Pro', '256GB', 'Natural Titanium', 'excellent', 82900, 'Excellent condition, no scratches. Original box and bill included.', 'Bangalore', 'Koramangala', 94, 1, 1, 1, 'active', unixepoch() - 3600, unixepoch() - 3600),
  ('seed-listing-2', 'seed-dealer-1', 'iPhone 14 128GB Midnight', 'iphones', 'iPhone 14', '128GB', 'Midnight', 'good', 44900, 'Battery replaced recently. Screen in great shape.', 'Bangalore', 'HSR Layout', 91, 1, 1, 0, 'active', unixepoch() - 7200, unixepoch() - 7200),
  ('seed-listing-3', 'seed-seller-1', 'iPhone 13 128GB Blue', 'iphones', 'iPhone 13', '128GB', 'Blue', 'like_new', 36500, 'Barely used, always in a case. Bill and box available.', 'Bangalore', 'Indiranagar', 88, 1, 1, 0, 'active', unixepoch() - 10800, unixepoch() - 10800),
  ('seed-listing-4', 'seed-dealer-1', 'MacBook Air M2 8/256 Space Grey', 'macbooks', 'MacBook Air M2', '256GB', 'Space Grey', 'excellent', 69900, 'Cycle count 45. AppleCare until 2027.', 'Bangalore', 'Whitefield', 100, 1, 1, 1, 'active', unixepoch() - 14400, unixepoch() - 14400),
  ('seed-listing-5', 'seed-seller-1', 'iPad Air 5 64GB WiFi Purple', 'ipads', 'iPad Air 5', '64GB', 'Purple', 'good', 32900, 'Light use for notes. Minor scuff on back.', 'Bangalore', 'Jayanagar', 100, 1, 1, 0, 'active', unixepoch() - 18000, unixepoch() - 18000),
  ('seed-listing-6', 'seed-dealer-1', 'Apple Watch Series 9 45mm GPS', 'watches', 'Apple Watch Series 9', '45mm', 'Midnight', 'like_new', 27500, 'Sealed accessory, watch mint condition.', 'Bangalore', 'Rajajinagar', 100, 1, 1, 1, 'active', unixepoch() - 21600, unixepoch() - 21600),
  ('seed-listing-7', 'seed-seller-1', 'AirPods Pro 2 (USB-C)', 'airpods', 'AirPods Pro 2', NULL, 'White', 'excellent', 15900, 'Bought 4 months ago. All tips included.', 'Bangalore', 'Bellandur', 100, 1, 1, 1, 'active', unixepoch() - 25200, unixepoch() - 25200)
ON CONFLICT(id) DO NOTHING;

UPDATE users SET show_phone = 1 WHERE id IN ('seed-dealer-1', 'seed-seller-1');

UPDATE listings SET latitude=12.9352, longitude=77.6245, geohash='tdr1w6', location_precision='area', location_updated_at=unixepoch() WHERE id='seed-listing-1';
UPDATE listings SET latitude=12.9121, longitude=77.6446, geohash='tdr1qy', location_precision='area', location_updated_at=unixepoch() WHERE id='seed-listing-2';
UPDATE listings SET latitude=12.9719, longitude=77.6412, geohash='tdr1yc', location_precision='area', location_updated_at=unixepoch() WHERE id='seed-listing-3';
UPDATE listings SET latitude=12.9698, longitude=77.75, geohash='tdr3c1', location_precision='area', location_updated_at=unixepoch() WHERE id='seed-listing-4';
UPDATE listings SET latitude=12.9308, longitude=77.5838, geohash='tdr1t3', location_precision='area', location_updated_at=unixepoch() WHERE id='seed-listing-5';
UPDATE listings SET latitude=12.9916, longitude=77.5522, geohash='tdr1ut', location_precision='area', location_updated_at=unixepoch() WHERE id='seed-listing-6';
UPDATE listings SET latitude=12.926, longitude=77.6767, geohash='tdr1x9', location_precision='area', location_updated_at=unixepoch() WHERE id='seed-listing-7';
