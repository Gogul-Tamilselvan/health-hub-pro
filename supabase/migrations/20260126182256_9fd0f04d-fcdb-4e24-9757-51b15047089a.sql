-- Update medicines RLS policies for new role structure
-- Drop existing policies
DROP POLICY IF EXISTS "Admins can delete medicines" ON public.medicines;
DROP POLICY IF EXISTS "Admins can insert medicines" ON public.medicines;
DROP POLICY IF EXISTS "Admins can update medicines" ON public.medicines;
DROP POLICY IF EXISTS "Staff can view medicines" ON public.medicines;

-- Create new policies: Receptionists manage, everyone can view
CREATE POLICY "Receptionists can insert medicines" 
ON public.medicines 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'receptionist'));

CREATE POLICY "Receptionists can update medicines" 
ON public.medicines 
FOR UPDATE 
USING (has_role(auth.uid(), 'receptionist'));

CREATE POLICY "Receptionists can delete medicines" 
ON public.medicines 
FOR DELETE 
USING (has_role(auth.uid(), 'receptionist'));

CREATE POLICY "Authenticated users can view medicines" 
ON public.medicines 
FOR SELECT 
USING (true);

-- Update earnings policies (receptionist manages instead of admin)
DROP POLICY IF EXISTS "Admins can update earnings" ON public.earnings;
DROP POLICY IF EXISTS "Admins can view earnings" ON public.earnings;

CREATE POLICY "Receptionists can update earnings" 
ON public.earnings 
FOR UPDATE 
USING (has_role(auth.uid(), 'receptionist'));

CREATE POLICY "Staff can view earnings" 
ON public.earnings 
FOR SELECT 
USING (has_role(auth.uid(), 'receptionist') OR has_role(auth.uid(), 'doctor'));

-- Update user_roles policies
DROP POLICY IF EXISTS "Admins can insert roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can update roles" ON public.user_roles;

CREATE POLICY "Receptionists can insert roles" 
ON public.user_roles 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'receptionist') OR (NOT EXISTS (SELECT 1 FROM user_roles)));

CREATE POLICY "Receptionists can update roles" 
ON public.user_roles 
FOR UPDATE 
USING (has_role(auth.uid(), 'receptionist'));

-- Update profiles view policy
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;

CREATE POLICY "Users can view own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = id OR has_role(auth.uid(), 'receptionist'));

-- Update doctors table policies
DROP POLICY IF EXISTS "Admins can insert doctors" ON public.doctors;
DROP POLICY IF EXISTS "Admins can update doctors" ON public.doctors;

CREATE POLICY "Receptionists can insert doctors" 
ON public.doctors 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'receptionist'));

CREATE POLICY "Receptionists can update doctors" 
ON public.doctors 
FOR UPDATE 
USING (has_role(auth.uid(), 'receptionist') OR auth.uid() = user_id);

-- Update patients policies
DROP POLICY IF EXISTS "Receptionists and admins can insert patients" ON public.patients;
DROP POLICY IF EXISTS "Staff can update patients" ON public.patients;
DROP POLICY IF EXISTS "Staff can view patients" ON public.patients;

CREATE POLICY "Receptionists can insert patients" 
ON public.patients 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'receptionist'));

CREATE POLICY "Staff can update patients" 
ON public.patients 
FOR UPDATE 
USING (
  has_role(auth.uid(), 'receptionist') OR 
  (has_role(auth.uid(), 'doctor') AND assigned_doctor_id IN (
    SELECT id FROM doctors WHERE user_id = auth.uid()
  ))
);

CREATE POLICY "Staff can view patients" 
ON public.patients 
FOR SELECT 
USING (
  has_role(auth.uid(), 'receptionist') OR 
  (has_role(auth.uid(), 'doctor') AND assigned_doctor_id IN (
    SELECT id FROM doctors WHERE user_id = auth.uid()
  ))
);