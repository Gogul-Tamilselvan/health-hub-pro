-- Make address and assigned_doctor_id optional by allowing NULL values
ALTER TABLE public.patients 
  ALTER COLUMN address DROP NOT NULL,
  ALTER COLUMN assigned_doctor_id DROP NOT NULL;

-- Set default empty string for address to avoid null handling issues
ALTER TABLE public.patients 
  ALTER COLUMN address SET DEFAULT '';