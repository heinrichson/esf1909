-- Event categories, each with its own colour in the calendar.
-- pistol, senior, junior, staevne, ferie, arrangement (default/other)
ALTER TABLE events ADD COLUMN category TEXT NOT NULL DEFAULT 'arrangement';

UPDATE events SET category = 'pistol'  WHERE title LIKE 'Pistol%';
UPDATE events SET category = 'senior'  WHERE title LIKE '%senior%';
UPDATE events SET category = 'junior'  WHERE title LIKE '%junior%';
UPDATE events SET category = 'staevne' WHERE title LIKE 'Stævne%';
UPDATE events SET category = 'ferie'   WHERE title LIKE '%ferie%';
