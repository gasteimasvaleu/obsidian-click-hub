CREATE OR REPLACE FUNCTION public.update_my_whatsapp(_optin boolean DEFAULT NULL::boolean, _phone text DEFAULT NULL::text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _uid uuid := auth.uid(); _email text; _name text; _n int;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT u.email, u.raw_user_meta_data->>'full_name' INTO _email, _name FROM auth.users u WHERE u.id = _uid;
  IF _phone IS NOT NULL AND (length(_phone) > 20 OR _phone !~ '^[0-9]+$') THEN RAISE EXCEPTION 'invalid phone'; END IF;
  UPDATE subscribers SET
    whatsapp_optin = COALESCE(_optin, whatsapp_optin),
    whatsapp_optin_at = CASE WHEN _optin IS NOT NULL THEN now() ELSE whatsapp_optin_at END,
    phone = COALESCE(_phone, phone),
    updated_at = now()
  WHERE user_id = _uid OR (_email IS NOT NULL AND lower(email) = lower(_email));
  GET DIAGNOSTICS _n = ROW_COUNT;
  IF _n = 0 AND _email IS NOT NULL THEN
    INSERT INTO subscribers (email, full_name, phone, subscription_status, user_id, whatsapp_optin, whatsapp_optin_at)
    VALUES (_email, _name, _phone, 'pending', _uid, COALESCE(_optin, false), CASE WHEN _optin IS NOT NULL THEN now() END);
  END IF;
END; $function$;

CREATE OR REPLACE FUNCTION public.my_phone_status()
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM subscribers s
    WHERE coalesce(s.phone,'') <> ''
      AND (s.user_id = auth.uid() OR lower(s.email) = lower((SELECT email FROM auth.users WHERE id = auth.uid())))
  );
$$;
REVOKE ALL ON FUNCTION public.my_phone_status() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_phone_status() TO authenticated;