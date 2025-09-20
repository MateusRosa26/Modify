-- =====================================================
-- FIX: RLS Policy for analytics_events table
-- Allow clients to insert analytics events
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "sellers_view_own_events" ON public.analytics_events;
DROP POLICY IF EXISTS "system_insert_events" ON public.analytics_events;

-- Create new policies that allow both clients and sellers to insert events
-- and view events related to their own products/seller_id

-- Policy for inserting events (both clients and sellers)
CREATE POLICY "users_insert_analytics_events" ON public.analytics_events
  FOR INSERT WITH CHECK (
    -- Allow if user is authenticated and has valid user_type
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND user_type IN ('CLIENT', 'SELLER')
    )
  );

-- Policy for viewing events (sellers can view their own events)
CREATE POLICY "sellers_view_own_analytics_events" ON public.analytics_events
  FOR SELECT USING (
    -- Sellers can view events where they are the seller_id
    auth.uid() = seller_id AND
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND user_type = 'SELLER'
    )
  );

-- Policy for viewing events (clients can view events they created)
CREATE POLICY "clients_view_own_analytics_events" ON public.analytics_events
  FOR SELECT USING (
    -- Clients can view events they created (based on user_id in event_data)
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND user_type = 'CLIENT'
      AND event_data->>'user_id' = auth.uid()::text
    )
  );

-- Add comment explaining the policies
COMMENT ON TABLE public.analytics_events IS 'Analytics events table with RLS policies allowing both clients and sellers to insert events, and appropriate viewing permissions';
