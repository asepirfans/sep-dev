-- Adds the QC Inspection System project. Safe to run twice: an existing project is left alone.
-- Photos and video ship with the site, so deploy the site before running this on the live database.
WITH added AS (
  INSERT INTO projects (title, slug, excerpt, overview, problem, automation_details, architecture, category, role, year, status, featured, display_order, cover_image_url, published_at)
  VALUES (
    'QC Inspection System',
    'qc-inspection-system',
    'A web app for quality inspection before shipping. Inspectors scan products and fill in digital checklists, then two people sign off each lot.',
    'Every lot is inspected before it ships. This app moves that work from paper to the browser: inspectors scan each unit, fill in a checklist and send it for approval.

The screens and video here are a redesigned demo with sample data. The system used at work is internal.',
    'Inspection was recorded on paper, which made it hard to follow one lot from inspection to approval.',
    '- Scan check: the code on the box is compared with the code on the product.
- Digital checklist: a lot can only be sent when every item is checked.
- Two-step approval: one person checks, another approves, and either can return the lot.
- History: every step is recorded with a name and time.
- Reports: approved lots can be exported to Excel.',
    '```
[ Inspector ]
  Scan box + product
  Fill in the checklist
        │
        ▼
[ Checker ]
  Check, or return it
        │
        ▼
[ Approver ]
  Approve, or return it
        │
        ▼
[ Done ]
  Excel report, print, PDF
```',
    'WEB_INDUSTRIAL', 'Software Engineer', 2026, 'published', true, 12,
    '/photos/qc-inspection-system/demo-dashboard.webp', now()
  )
  ON CONFLICT (slug) DO NOTHING
  RETURNING id
), photos AS (
  INSERT INTO project_media (project_id, media_type, url, alt_text, display_order)
  SELECT added.id, 'image', '/photos/qc-inspection-system/' || p.file, p.alt, p.position
  FROM added, (VALUES
    ('demo-scan.webp', 'Scan screen: box and product codes match', 1),
    ('demo-checklist.webp', 'Checklist with seven of ten items checked', 2),
    ('demo-approvals.webp', 'Board with inspected, checked and approved lots', 3),
    ('demo-report.webp', 'Report of an approved lot', 4)
  ) AS p(file, alt, position)
  RETURNING 1
)
INSERT INTO project_technologies (project_id, technology_id)
SELECT added.id, t.id FROM added, technologies t WHERE t.slug IN ('php', 'sql-server');
