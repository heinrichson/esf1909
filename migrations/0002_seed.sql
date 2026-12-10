INSERT INTO news (title, body, author, published_at) VALUES
('Velkommen til vores nye hjemmeside',
 'Dette er en demo af Espergærde Skytteforenings nye hjemmeside. Nyheder og kalender kan opdateres fra admin-siden.',
 'Bestyrelsen', '2026-12-10'),
('Skydesportens Dag',
 'Tag familien og venner med til Skydesportens Dag! Vi slår dørene op lørdag kl. 10.00 til 15.00 på foreningens baner på Mørdrupskolen i Espergærde, indgang fra Nørremarken v/nedgang til SFO. Alle, unge som gamle, kan være med, når vi skal prøve at ramme skiven med kyndig vejledning fra vores frivillige.',
 'Peter', '2025-10-02');

INSERT INTO events (title, description, location, start, end, all_day) VALUES
('Pistolskydning', 'Ugentlig pistolskydning.', 'Mørdrupskolen, kælderen', '2026-12-16T19:00', '2026-12-16T21:00', 0),
('Riffelskydning – seniorer', 'Ugentlig riffelskydning for seniorer.', 'Mørdrupskolen, kælderen', '2026-12-15T19:00', '2026-12-15T21:00', 0),
('Riffelskydning – juniorer', 'Ugentlig riffelskydning for juniorer.', 'Mørdrupskolen, kælderen', '2026-12-17T19:00', '2026-12-17T21:00', 0),
('Juleskydning', 'Hyggelig juleskydning med præmier og gløgg.', 'Mørdrupskolen, kælderen', '2026-12-19T13:00', '2026-12-19T16:00', 0),
('Juleferie – ingen skydning', 'Banerne er lukket i juleferien.', '', '2026-12-21', '2027-01-04', 1),
('Generalforsamling', 'Ordinær generalforsamling. Dagsorden udsendes senest 14 dage før.', 'Mørdrupskolen', '2027-02-24T19:30', '2027-02-24T21:30', 0);
