-- Jarvis — Gestion de programmes pour chantres
-- Exécuter ce script dans l'éditeur SQL de Supabase

CREATE TYPE user_role AS ENUM ('member', 'leader', 'admin');
CREATE TYPE voice_type AS ENUM ('soprano', 'alto', 'tenor', 'bass');

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'member',
  voices voice_type[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  event_date DATE,
  description TEXT,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE program_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  position INT NOT NULL DEFAULT 0,
  leader_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE program_item_backups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_item_id UUID NOT NULL REFERENCES program_items(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  voice voice_type NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (program_item_id, voice)
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_program_items_program ON program_items(program_id);
CREATE INDEX idx_backups_item ON program_item_backups(program_item_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, read);

-- Profil auto-créé à l'inscription
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    CASE
      WHEN (SELECT COUNT(*) FROM profiles) = 0 THEN 'admin'::user_role
      ELSE 'member'::user_role
    END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Mise à jour updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER programs_updated_at BEFORE UPDATE ON programs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER program_items_updated_at BEFORE UPDATE ON program_items
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Notifications automatiques
CREATE OR REPLACE FUNCTION notify_program_change()
RETURNS TRIGGER AS $$
DECLARE
  target_program_id UUID;
  msg TEXT;
  actor_id UUID;
BEGIN
  actor_id := auth.uid();

  IF TG_TABLE_NAME = 'programs' THEN
    target_program_id := COALESCE(NEW.id, OLD.id);
    msg := 'Le programme « ' || COALESCE(NEW.title, OLD.title) || ' » a été modifié.';
  ELSIF TG_TABLE_NAME = 'program_items' THEN
    target_program_id := COALESCE(NEW.program_id, OLD.program_id);
    msg := 'Le chant « ' || COALESCE(NEW.title, OLD.title) || ' » a été modifié.';
  ELSIF TG_TABLE_NAME = 'program_item_backups' THEN
    SELECT pi.program_id INTO target_program_id
    FROM program_items pi
    WHERE pi.id = COALESCE(NEW.program_item_id, OLD.program_item_id);
    msg := 'Les remplaçants d''un chant ont été modifiés.';
  END IF;

  IF actor_id IS NOT NULL AND target_program_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, program_id, message)
    SELECT p.id, target_program_id, msg
    FROM profiles p
    WHERE p.id != actor_id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER notify_programs AFTER INSERT OR UPDATE OR DELETE ON programs
  FOR EACH ROW EXECUTE FUNCTION notify_program_change();
CREATE TRIGGER notify_items AFTER INSERT OR UPDATE OR DELETE ON program_items
  FOR EACH ROW EXECUTE FUNCTION notify_program_change();
CREATE TRIGGER notify_backups AFTER INSERT OR UPDATE OR DELETE ON program_item_backups
  FOR EACH ROW EXECUTE FUNCTION notify_program_change();

-- RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_item_backups ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION is_leader_or_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role IN ('leader', 'admin')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Profiles: lecture pour tous, édition de son profil ou admin
CREATE POLICY "profiles_select" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() OR is_leader_or_admin());
CREATE POLICY "profiles_admin_update" ON profiles FOR UPDATE TO authenticated
  USING (is_leader_or_admin());

-- Programs
CREATE POLICY "programs_select" ON programs FOR SELECT TO authenticated USING (true);
CREATE POLICY "programs_write" ON programs FOR ALL TO authenticated
  USING (is_leader_or_admin()) WITH CHECK (is_leader_or_admin());

-- Program items
CREATE POLICY "items_select" ON program_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "items_write" ON program_items FOR ALL TO authenticated
  USING (is_leader_or_admin()) WITH CHECK (is_leader_or_admin());

-- Backups
CREATE POLICY "backups_select" ON program_item_backups FOR SELECT TO authenticated USING (true);
CREATE POLICY "backups_write" ON program_item_backups FOR ALL TO authenticated
  USING (is_leader_or_admin()) WITH CHECK (is_leader_or_admin());

-- Notifications
CREATE POLICY "notifications_select_own" ON notifications FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "notifications_update_own" ON notifications FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE programs;
ALTER PUBLICATION supabase_realtime ADD TABLE program_items;
