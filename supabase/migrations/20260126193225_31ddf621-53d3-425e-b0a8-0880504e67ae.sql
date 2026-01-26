-- Add consultation fee and payment status to patients table
ALTER TABLE public.patients 
ADD COLUMN consultation_fee NUMERIC DEFAULT 0,
ADD COLUMN is_paid BOOLEAN DEFAULT false;