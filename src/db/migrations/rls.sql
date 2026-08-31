-- Enable Row Level Security on all tables
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- 1. Public Read Policy for Published Projects
DROP POLICY IF EXISTS "Public can view published projects" ON projects;
CREATE POLICY "Public can view published projects"
ON projects FOR SELECT
TO public
USING (status = 'published');

-- 2. Authenticated Admin Full Access Policy for Projects
DROP POLICY IF EXISTS "Authenticated users have full access to projects" ON projects;
CREATE POLICY "Authenticated users have full access to projects"
ON projects FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- 3. Technologies Policies (Public can read, Authenticated can manage)
DROP POLICY IF EXISTS "Public can view technologies" ON technologies;
CREATE POLICY "Public can view technologies"
ON technologies FOR SELECT
TO public
USING (true);

DROP POLICY IF EXISTS "Authenticated users have full access to technologies" ON technologies;
CREATE POLICY "Authenticated users have full access to technologies"
ON technologies FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- 4. Project Technologies Policies
DROP POLICY IF EXISTS "Public can view project technologies" ON project_technologies;
CREATE POLICY "Public can view project technologies"
ON project_technologies FOR SELECT
TO public
USING (true);

DROP POLICY IF EXISTS "Authenticated users have full access to project technologies" ON project_technologies;
CREATE POLICY "Authenticated users have full access to project technologies"
ON project_technologies FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- 5. Project Media Policies
DROP POLICY IF EXISTS "Public can view project media" ON project_media;
CREATE POLICY "Public can view project media"
ON project_media FOR SELECT
TO public
USING (true);

DROP POLICY IF EXISTS "Authenticated users have full access to project media" ON project_media;
CREATE POLICY "Authenticated users have full access to project media"
ON project_media FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- 6. Site Settings Policies
DROP POLICY IF EXISTS "Public can view site settings" ON site_settings;
CREATE POLICY "Public can view site settings"
ON site_settings FOR SELECT
TO public
USING (true);

DROP POLICY IF EXISTS "Authenticated users have full access to site settings" ON site_settings;
CREATE POLICY "Authenticated users have full access to site settings"
ON site_settings FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);
