-- KSEB Office Digital Portal — Development & Testing Seed Data

INSERT INTO roles (code, name, description) VALUES
  ('SUPER_ADMIN', 'Super Administrator', 'Full system access, user management, and content publishing'),
  ('EDITOR', 'Content Editor', 'Create and edit drafts and submit for approval'),
  ('APPROVER', 'Content Approver', 'Review, approve/reject, and publish official content'),
  ('MEDIA_MANAGER', 'Media Manager', 'Manage photos, videos, and gallery categories')
ON CONFLICT (code) DO NOTHING;

INSERT INTO office_settings (
  office_name_ml, office_name_en, office_code, tagline_ml, tagline_en, logo_url,
  address_ml, address_en, phone_primary, phone_emergency, email,
  working_hours_ml, working_hours_en,
  official_consumer_portal_url, official_bill_payment_url, official_complaint_url
)
SELECT
  'കെ.എസ്.ഇ.ബി. കുമ്പഴ',
  'KSEB Kumbazha',
  'SEC-4601',
  'പത്തനംതിട്ട ഇലക്ട്രിക്കൽ ഡിവിഷന് കീഴിൽ കുമ്പഴ പ്രദേശത്തെ വിശ്വസനീയ വൈദ്യുതി സേവന കേന്ദ്രം',
  'Reliable electricity distribution & citizen support under Pathanamthitta Electrical Division',
  '/images/kseb-official-logo.svg',
  'കെ.എസ്.ഇ.ബി. ഇലക്ട്രിക്കൽ സെക്ഷൻ ഓഫീസ്, കുമ്പഴ, പത്തനംതിട്ട, കേരളം - 689653',
  'KSEB Electrical Section Office, Kumbazha, Pathanamthitta, Kerala - 689653',
  '0468-2334438 / 9446009424',
  '1912 / 9446009423',
  'aekumbazha.pta@kseb.in',
  'തിങ്കൾ - ശനി: രാവിലെ 10:00 മുതൽ വൈകിട്ട് 5:00 വരെ',
  'Monday - Saturday: 10:00 AM to 5:00 PM',
  'https://wss.kseb.in/selfservices/',
  'https://wss.kseb.in/selfservices/quickpay',
  'https://wss.kseb.in/selfservices/registercomplaint'
WHERE NOT EXISTS (SELECT 1 FROM office_settings);

INSERT INTO departments (name_ml, name_en, sort_order) VALUES
  ('ഭരണ വിഭാഗം & മേൽനോട്ടം', 'Administration & Engineering', 1),
  ('ലൈനുകളും അറ്റകുറ്റപ്പണിയും', 'Lines & Field Maintenance', 2),
  ('ബില്ലിംഗ് & റവന്യൂ', 'Billing & Consumer Services', 3);

INSERT INTO staff_designations (title_ml, title_en, hierarchy_level) VALUES
  ('അസിസ്റ്റന്റ് എഞ്ചിനീയർ (AE)', 'Assistant Engineer (AE)', 1),
  ('സബ് എഞ്ചിനീയർ', 'Sub Engineer', 2),
  ('ഓവർസിയർ / സൂപ്പർവൈസർ', 'Overseer / Supervisor', 3),
  ('സീനിയർ സൂപ്രണ്ട്', 'Senior Superintendent (Admin)', 4),
  ('സീനിയർ ലൈൻമാൻ', 'Senior Lineman', 5),
  ('ഫീൽഡ് ടെക്നീഷ്യൻ', 'Field Technician', 6);

INSERT INTO gallery_categories (slug, name_ml, name_en, sort_order) VALUES
  ('events', 'ഓഫീസ് പരിപാടികൾ', 'Office Events', 1),
  ('infrastructure', 'അടിസ്ഥാന സൗകര്യങ്ങൾ', 'Infrastructure', 2),
  ('safety', 'സുരക്ഷാ ബോധവൽക്കരണം', 'Safety Awareness', 3)
ON CONFLICT (slug) DO NOTHING;
