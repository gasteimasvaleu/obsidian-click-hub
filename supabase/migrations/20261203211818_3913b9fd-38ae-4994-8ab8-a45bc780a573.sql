CREATE TABLE public.advent_wreath (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  year integer NOT NULL,
  week integer NOT NULL,
  lit_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, year, week)
);
GRANT SELECT, INSERT ON public.advent_wreath TO authenticated;
GRANT ALL ON public.advent_wreath TO service_role;
ALTER TABLE public.advent_wreath ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own wreath select" ON public.advent_wreath FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own wreath insert" ON public.advent_wreath FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND week BETWEEN 1 AND 4);

CREATE TABLE public.user_stickers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  sticker_id text NOT NULL,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  seen boolean NOT NULL DEFAULT false,
  UNIQUE (user_id, sticker_id)
);
GRANT SELECT, INSERT, UPDATE ON public.user_stickers TO authenticated;
GRANT ALL ON public.user_stickers TO service_role;
ALTER TABLE public.user_stickers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own stickers select" ON public.user_stickers FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own stickers insert" ON public.user_stickers FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own stickers update" ON public.user_stickers FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.sacrament_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  track text NOT NULL,
  step integer NOT NULL,
  quiz_score integer NOT NULL DEFAULT 0,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, track, step)
);
GRANT SELECT, INSERT, UPDATE ON public.sacrament_progress TO authenticated;
GRANT ALL ON public.sacrament_progress TO service_role;
ALTER TABLE public.sacrament_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own sacrament select" ON public.sacrament_progress FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own sacrament insert" ON public.sacrament_progress FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND track IN ('comunhao','crisma'));
CREATE POLICY "own sacrament update" ON public.sacrament_progress FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);