ALTER TABLE public.afiliados
ADD COLUMN IF NOT EXISTS estado_civil text DEFAULT NULL;

ALTER TABLE public.afiliados
DROP CONSTRAINT IF EXISTS afiliados_estado_civil_check;

ALTER TABLE public.afiliados
ADD CONSTRAINT afiliados_estado_civil_check
CHECK (estado_civil IS NULL OR estado_civil IN ('Soltero(a)', 'Casado(a)'));
