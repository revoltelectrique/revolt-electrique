// Protection anti-robot partagée par les formulaires (contact + location RDT).
// Aucune dépendance externe, invisible pour les vrais visiteurs.

// Délai minimum entre l'affichage du formulaire et la soumission.
// Un humain met plusieurs secondes à remplir ; un robot soumet en quelques ms.
const MIN_FILL_MS = 3000

export type AntiSpamInput = {
  // Champ honeypot : caché à l'écran, doit toujours rester vide.
  website?: unknown
  // Horodatage (ms) du moment où le formulaire a été chargé côté client.
  _loadedAt?: unknown
}

export type SpamCheck = { spam: boolean; reason?: string }

/**
 * Détecte une soumission automatisée.
 * Retourne { spam: true, reason } si la requête provient vraisemblablement d'un robot.
 */
export function detectSpam(body: AntiSpamInput): SpamCheck {
  // 1. Honeypot — seul un robot remplit ce champ invisible.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return { spam: true, reason: 'honeypot' }
  }

  // 2. Piège temporel — soumission quasi instantanée = robot.
  const loadedAt = Number(body._loadedAt)
  if (Number.isFinite(loadedAt) && loadedAt > 0) {
    const elapsed = Date.now() - loadedAt
    if (elapsed < MIN_FILL_MS) {
      return { spam: true, reason: 'too_fast' }
    }
  }

  return { spam: false }
}
