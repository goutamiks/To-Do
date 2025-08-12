CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.chats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id uuid NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role text NOT NULL CHECK (role in ('user','assistant')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS messages_chat_id_created_at_idx ON public.messages(chat_id, created_at);

-- Enable RLS
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Policies: only owners can CRUD their chats
DO $$ BEGIN
  CREATE POLICY chats_select_own ON public.chats
    FOR SELECT USING (user_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'x-hasura-user-id')::uuid);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY chats_insert_own ON public.chats
    FOR INSERT WITH CHECK (user_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'x-hasura-user-id')::uuid);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY chats_update_own ON public.chats
    FOR UPDATE USING (user_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'x-hasura-user-id')::uuid)
    WITH CHECK (user_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'x-hasura-user-id')::uuid);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY chats_delete_own ON public.chats
    FOR DELETE USING (user_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'x-hasura-user-id')::uuid);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Policies: messages only within owned chats
DO $$ BEGIN
  CREATE POLICY messages_select_own ON public.messages
    FOR SELECT USING (
      EXISTS (
        SELECT 1 FROM public.chats c
        WHERE c.id = messages.chat_id
          AND c.user_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'x-hasura-user-id')::uuid
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY messages_insert_own ON public.messages
    FOR INSERT WITH CHECK (
      EXISTS (
        SELECT 1 FROM public.chats c
        WHERE c.id = messages.chat_id
          AND c.user_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'x-hasura-user-id')::uuid
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY messages_update_own ON public.messages
    FOR UPDATE USING (
      EXISTS (
        SELECT 1 FROM public.chats c
        WHERE c.id = messages.chat_id
          AND c.user_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'x-hasura-user-id')::uuid
      )
    ) WITH CHECK (
      EXISTS (
        SELECT 1 FROM public.chats c
        WHERE c.id = messages.chat_id
          AND c.user_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'x-hasura-user-id')::uuid
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY messages_delete_own ON public.messages
    FOR DELETE USING (
      EXISTS (
        SELECT 1 FROM public.chats c
        WHERE c.id = messages.chat_id
          AND c.user_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'x-hasura-user-id')::uuid
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;