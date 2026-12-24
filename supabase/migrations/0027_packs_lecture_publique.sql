-- Catalogue des packs de crédits : lisible sans session.
--
-- La règle de lecture appelait is_billing_admin(), que le rôle « anon » n'a pas le droit d'exécuter : toute lecture
-- sans session échouait (« permission denied for function is_billing_admin »). Conséquences : la page d'achat d'un pack
-- répondait « introuvable », le lien de paiement d'un pack ne pouvait pas être créé, et le webhook de paiement ne
-- reconnaissait aucun pack.
--
-- Les packs actifs sont publics (comme les offres) ; l'administrateur garde l'accès complet, packs inactifs compris,
-- par la règle « packs_admin » (toutes opérations, réservée aux administrateurs connectés).
alter policy packs_read on public.billing_packs using (active);
