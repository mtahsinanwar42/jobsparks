\set ON_ERROR_STOP on
SELECT 'CREATE DATABASE jobsparks'
WHERE NOT EXISTS (
  SELECT 1
  FROM pg_database
  WHERE datname = 'jobsparks'
)\gexec
\connect jobsparks
