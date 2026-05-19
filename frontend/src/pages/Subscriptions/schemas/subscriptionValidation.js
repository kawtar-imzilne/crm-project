import { z } from 'zod';

/**
 * Schéma Zod pour la validation du formulaire d'abonnement
 * Inclut la validation des items
 */

const SubscriptionItemSchema = z.object({
  rowKey: z.string().optional(),
  product_id: z.string().or(z.number()).refine((val) => val !== '' && val !== null, {
    message: 'Produit requis',
  }),
  quantity: z.coerce
    .number()
    .min(1, 'Quantité doit être au minimum 1')
    .max(999999, 'Quantité invalide'),
  unit_price: z.coerce
    .number()
    .min(0, 'Prix doit être positif')
    .max(999999.99, 'Prix invalide'),
  discount: z.coerce.number().min(0, 'Remise invalide').optional().default(0),
  tax_rate: z.coerce.number().min(0, 'Taux TVA invalide').max(100, 'Taux TVA invalide').optional().default(0),
  metadata: z.record(z.any()).optional(),
  product_snapshot: z.any().optional(),
});

export const SubscriptionFormSchema = z.object({
  client_id: z.string().or(z.number()).refine((val) => val !== '' && val !== null, {
    message: 'Client requis',
  }),
  items: z
    .array(SubscriptionItemSchema)
    .min(1, 'Au moins un produit est requis')
    .max(100, 'Maximum 100 produits par abonnement'),
  type: z.enum(['monthly', 'yearly']),
  status: z.enum(['active', 'expired', 'cancelled', 'pending']).optional().default('active'),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date de début invalide'),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date de fin invalide'),
  billing_cycle: z.enum(['monthly', 'yearly']).optional(),
  auto_renew: z.boolean().optional().default(true),
  notes: z.string().optional(),
}).refine(
  (data) => new Date(data.end_date) > new Date(data.start_date),
  {
    message: 'La date de fin doit être postérieure à la date de début',
    path: ['end_date'],
  }
);
