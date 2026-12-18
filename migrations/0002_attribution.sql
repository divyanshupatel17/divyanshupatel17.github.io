ALTER TABLE events ADD COLUMN visit TEXT;
ALTER TABLE events ADD COLUMN channel TEXT;
ALTER TABLE events ADD COLUMN src TEXT;
ALTER TABLE events ADD COLUMN medium TEXT;
ALTER TABLE events ADD COLUMN campaign TEXT;
ALTER TABLE events ADD COLUMN ref TEXT;
ALTER TABLE events ADD COLUMN app TEXT;

CREATE INDEX events_code_channel ON events (code, channel);
