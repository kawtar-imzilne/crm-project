import { useState, useCallback } from 'react';

/**
 * Hook personnalisé pour gérer les items d'abonnement
 * Gère: ajout, suppression, duplication, modification, calculs
 */
export function useSubscriptionItems(initialItems = []) {
  const [items, setItems] = useState(
    initialItems.length > 0
      ? initialItems.map((item, idx) => ({
          rowKey: item.rowKey || `item-${Date.now()}-${idx}`,
          product_id: item.product_id || '',
          quantity: item.quantity || 1,
          unit_price: item.unit_price || 0,
          discount: item.discount || 0,
          tax_rate: item.tax_rate || 0,
          metadata: item.metadata || {},
          product_snapshot: item.product_snapshot || null,
        }))
      : []
  );

  // Ajouter un nouvel item
  const addItem = useCallback(() => {
    const newItem = {
      rowKey: `item-${Date.now()}-${Math.random()}`,
      product_id: '',
      quantity: 1,
      unit_price: 0,
      discount: 0,
      tax_rate: 0,
      metadata: {},
      product_snapshot: null,
    };
    setItems((prev) => [...prev, newItem]);
  }, []);

  // Supprimer un item
  const removeItem = useCallback((index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // Dupliquer un item
  const duplicateItem = useCallback((index) => {
    setItems((prev) => {
      const item = prev[index];
      const newItem = {
        ...item,
        rowKey: `item-${Date.now()}-${Math.random()}`,
      };
      return [...prev.slice(0, index + 1), newItem, ...prev.slice(index + 1)];
    });
  }, []);

  // Modifier un item
  const updateItem = useCallback((index, updates) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...updates } : item))
    );
  }, []);

  // Réordonner les items (pour drag & drop)
  const reorderItems = useCallback((fromIndex, toIndex) => {
    setItems((prev) => {
      const result = [...prev];
      const [removed] = result.splice(fromIndex, 1);
      result.splice(toIndex, 0, removed);
      return result;
    });
  }, []);

  // Réinitialiser les items
  const reset = useCallback((newItems = []) => {
    setItems(
      newItems.length > 0
        ? newItems.map((item, idx) => ({
            rowKey: item.rowKey || `item-${Date.now()}-${idx}`,
            product_id: item.product_id || '',
            quantity: item.quantity || 1,
            unit_price: item.unit_price || 0,
            discount: item.discount || 0,
            tax_rate: item.tax_rate || 0,
            metadata: item.metadata || {},
            product_snapshot: item.product_snapshot || null,
          }))
        : []
    );
  }, []);

  // Valider que les items ont les champs requis
  const validate = useCallback(() => {
    const errors = {};
    items.forEach((item, index) => {
      const itemErrors = [];
      if (!item.product_id) itemErrors.push('Produit requis');
      if (!item.quantity || parseFloat(item.quantity) < 1) itemErrors.push('Quantité invalide');
      if (!item.unit_price || parseFloat(item.unit_price) < 0) itemErrors.push('Prix invalide');
      if (itemErrors.length > 0) {
        errors[index] = itemErrors.join(', ');
      }
    });
    return errors;
  }, [items]);

  return {
    items,
    addItem,
    removeItem,
    duplicateItem,
    updateItem,
    reorderItems,
    reset,
    validate,
    itemsCount: items.length,
  };
}
