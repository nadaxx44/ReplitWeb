-- Seed Arabic name and description for the 3 default bookable services
-- Run once after adding name_ar / description_ar columns (Task #22)
-- Idempotent: only updates rows that have no Arabic name set yet

UPDATE bookable_services SET
  name_ar = 'جلسة التوعية بالأمن السيبراني',
  description_ar = 'جلسة فردية مركّزة لرفع مستوى الوعي السيبراني لدى الأفراد والفرق'
WHERE name = 'Cybersecurity Awareness Session' AND name_ar IS NULL;

UPDATE bookable_services SET
  name_ar = 'استشارة تقييم الأمن السيبراني',
  description_ar = 'استشارة منظمة لتقييم وضعك الأمني الحالي وتحديد الثغرات والمخاطر'
WHERE name = 'Security Assessment Consultation' AND name_ar IS NULL;

UPDATE bookable_services SET
  name_ar = 'جلسة تعريفية للاستجابة للحوادث',
  description_ar = 'جلسة تعريفية لمدة 30 دقيقة حول آليات الاستجابة الفعّالة للحوادث الأمنية'
WHERE name = 'Incident Response Briefing' AND name_ar IS NULL;
