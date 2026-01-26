-- Allow receptionists to delete patients
CREATE POLICY "Receptionists can delete patients" 
ON public.patients 
FOR DELETE 
USING (has_role(auth.uid(), 'receptionist'::app_role));