-- Retour à la règle de lecture d'origine.
alter policy packs_read on public.billing_packs using (active or public.is_billing_admin());
