window.PP_CONFIG = {
  url: 'https://bcysxilkhnpayvfhlkju.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJjeXN4aWxraG5wYXl2Zmhsa2p1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE4MjU4NTAsImV4cCI6MjEwNzQwMTg1MH0.M0huMkiTDPDfpCL8-w2p_u0lmGcqIwlj6SFhjm3ZhVU',
  // Boutique ouverte : compte Stripe réel activé (21/10/2026)
  shopOpen: true,
  // Liens de paiement Stripe (Payment Links) : colle chaque lien entre les guillemets
  shop: {
    starter: 'https://buy.stripe.com/cNi4gy9nE2ny7Yy37f8k804',   // Pack Démarrage · 2,99 €
    p1: 'https://buy.stripe.com/8x2aEW0R89Q00w623b8k802',        // Poignée de pièces · 1,99 €
    p2: 'https://buy.stripe.com/cNi9AS57o1ju7YyazH8k803',        // Sac de pièces · 4,99 €
    p3: 'https://buy.stripe.com/14AdR87fwaU4diS23b8k800',        // Coffre de chantier · 9,99 €
    p4: 'https://buy.stripe.com/bJecN49nE8LWbaK37f8k801',        // Benne de pièces · 19,99 €
    passor: '',                                                  // Pass Chantier Or · 3,99 € (lien à créer dans Stripe, même réglage de retour que les autres)
  },
};
