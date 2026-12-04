-- Unique only among live rows, so a soft-deleted ISBN/email can be reused
CREATE UNIQUE INDEX books_isbn_live_key   ON books   (isbn)  WHERE deleted_at IS NULL AND isbn IS NOT NULL;
CREATE UNIQUE INDEX members_email_live_key ON members (email) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX users_email_live_key   ON users   (email) WHERE deleted_at IS NULL;

-- Search by author (the "authors" array)
CREATE INDEX books_authors_gin ON books USING GIN (authors);

-- Constraints
ALTER TABLE books ADD CONSTRAINT books_total_copies_chk CHECK (total_copies >= 0);
ALTER TABLE loans ADD CONSTRAINT loans_fine_chk CHECK (
  (fine_amount IS NULL AND fine_currency IS NULL)
  OR (fine_amount >= 0 AND fine_currency IS NOT NULL)
);
ALTER TABLE settings ADD CONSTRAINT settings_version_chk CHECK (version >= 1);

-- loan_events is append-only
CREATE FUNCTION refuse_loan_events_change() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'loan_events is append-only (% refused)', TG_OP;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER loan_events_no_change
  BEFORE UPDATE OR DELETE ON loan_events
  FOR EACH ROW EXECUTE FUNCTION refuse_loan_events_change();

CREATE TRIGGER loan_events_no_truncate
  BEFORE TRUNCATE ON loan_events
  FOR EACH STATEMENT EXECUTE FUNCTION refuse_loan_events_change();
