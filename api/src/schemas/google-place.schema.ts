/**
 * Schéma Zod de la réponse Google Places API (New) pour une fiche établissement.
 * Seuls les champs demandés dans le masque (X-Goog-FieldMask) sont décrits ;
 * la validation protège le site contre une réponse inattendue de Google.
 */
import { z } from 'zod';

const googleReviewSchema = z.object({
  rating: z.number().min(0).max(5).optional(),
  relativePublishTimeDescription: z.string().optional(),
  publishTime: z.string().optional(),
  text: z.object({ text: z.string() }).optional(),
  originalText: z.object({ text: z.string() }).optional(),
  authorAttribution: z
    .object({
      displayName: z.string().optional(),
      uri: z.string().optional(),
      photoUri: z.string().optional(),
    })
    .optional(),
  googleMapsUri: z.string().optional(),
});

export const googlePlaceSchema = z.object({
  rating: z.number().min(0).max(5).optional(),
  userRatingCount: z.number().int().nonnegative().optional(),
  googleMapsUri: z.string().optional(),
  reviews: z.array(googleReviewSchema).optional(),
});

/** Champs demandés à Google : chacun est facturé selon son niveau (SKU). */
export const GOOGLE_PLACE_FIELD_MASK = 'rating,userRatingCount,googleMapsUri,reviews';

export type GooglePlace = z.infer<typeof googlePlaceSchema>;
