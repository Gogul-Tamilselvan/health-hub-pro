-- Drop and recreate profiles policies with explicit deny-by-default approach
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

-- Explicit SELECT policy: Only profile owner OR receptionist can view
CREATE POLICY "Profile owner or receptionist can view"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  auth.uid() = id 
  OR has_role(auth.uid(), 'receptionist')
);

-- INSERT: Only the user themselves can create their profile (matches their auth id)
CREATE POLICY "Users can insert own profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- UPDATE: Only the user themselves can update their profile
CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Ensure anon role has no access
REVOKE ALL ON public.profiles FROM anon;