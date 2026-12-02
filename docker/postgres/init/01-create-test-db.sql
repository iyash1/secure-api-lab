-- Create a dedicated test database for the pytest fixture.
-- This script is executed only when the PostgreSQL data volume is first initialized.
CREATE DATABASE secure_api_lab_test OWNER secure_api_user;
