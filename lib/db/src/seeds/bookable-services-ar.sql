-- Seed Arabic name and description for the 3 default bookable services
-- Run once after adding name_ar / description_ar columns (Task #22)
UPDATE bookable_services SET
  name_ar = 'جلسة توعية بالأمن السيبراني',
  description_ar = 'جلسة تفاعلية لرفع الوعي السيبراني لدى الأفراد والمؤسسات'
WHERE name = 'Cybersecurity Awareness Session' AND name_ar IS NULL;

UPDATE bookable_services SET
  name_ar = 'استشارة تقييم الأمن',
  description_ar = 'تقييم شامل للوضع الأمني وتحديد الثغرات والمخاطر'
WHERE name = 'Security Assessment Consultation' AND name_ar IS NULL;

UPDATE bookable_services SET
  name_ar = 'إحاطة الاستجابة للحوادث',
  description_ar = 'إرشاد متخصص في التعامل مع الحوادث الأمنية والتعافي منها'
WHERE name = 'Incident Response Briefing' AND name_ar IS NULL;
