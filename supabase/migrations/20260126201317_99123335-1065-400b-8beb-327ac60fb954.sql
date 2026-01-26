-- Drop existing view policy for patients
DROP POLICY IF EXISTS "Staff can view patients" ON public.patients;

-- Create new policy allowing doctors to view all today's not-attended patients
CREATE POLICY "Staff can view patients" 
ON public.patients 
FOR SELECT 
USING (
  has_role(auth.uid(), 'receptionist'::app_role) 
  OR has_role(auth.uid(), 'doctor'::app_role)
);