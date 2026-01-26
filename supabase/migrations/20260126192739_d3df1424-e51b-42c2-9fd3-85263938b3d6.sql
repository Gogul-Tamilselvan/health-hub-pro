-- Create bills table
CREATE TABLE public.bills (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  bill_number TEXT NOT NULL,
  patient_id UUID REFERENCES public.patients(id),
  total_amount NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create bill_items table
CREATE TABLE public.bill_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  bill_id UUID NOT NULL REFERENCES public.bills(id) ON DELETE CASCADE,
  medicine_id UUID REFERENCES public.medicines(id),
  medicine_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  price_per_unit NUMERIC NOT NULL,
  total NUMERIC NOT NULL
);

-- Enable RLS
ALTER TABLE public.bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bill_items ENABLE ROW LEVEL SECURITY;

-- Bills policies
CREATE POLICY "Receptionists can view bills"
ON public.bills FOR SELECT
USING (has_role(auth.uid(), 'receptionist'::app_role));

CREATE POLICY "Receptionists can insert bills"
ON public.bills FOR INSERT
WITH CHECK (has_role(auth.uid(), 'receptionist'::app_role));

-- Bill items policies
CREATE POLICY "Receptionists can view bill items"
ON public.bill_items FOR SELECT
USING (has_role(auth.uid(), 'receptionist'::app_role));

CREATE POLICY "Receptionists can insert bill items"
ON public.bill_items FOR INSERT
WITH CHECK (has_role(auth.uid(), 'receptionist'::app_role));

-- Function to generate bill number
CREATE OR REPLACE FUNCTION public.generate_bill_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE 
  current_date_str TEXT;
  bill_count INTEGER;
  new_bill_number TEXT;
BEGIN
  current_date_str := TO_CHAR(CURRENT_DATE, 'YYYYMMDD');
  SELECT COUNT(*) + 1 INTO bill_count 
  FROM public.bills 
  WHERE DATE(created_at) = CURRENT_DATE;
  new_bill_number := 'BILL-' || current_date_str || '-' || LPAD(bill_count::TEXT, 4, '0');
  RETURN new_bill_number;
END;
$$;