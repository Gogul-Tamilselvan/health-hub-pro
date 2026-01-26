-- Create new status enum
CREATE TYPE public.patient_status_new AS ENUM ('attended', 'not_attended');

-- Update the patients table to use the new enum
ALTER TABLE public.patients 
  ALTER COLUMN status DROP DEFAULT,
  ALTER COLUMN status TYPE public.patient_status_new 
    USING CASE 
      WHEN status::text = 'discharged' THEN 'attended'::public.patient_status_new
      ELSE 'not_attended'::public.patient_status_new
    END,
  ALTER COLUMN status SET DEFAULT 'not_attended'::public.patient_status_new;

-- Drop old enum and rename new one
DROP TYPE public.patient_status;
ALTER TYPE public.patient_status_new RENAME TO patient_status;