import React, { useState, useMemo } from 'react';
import { Trash2, Copy, ChevronDown } from 'lucide-react';

/**
 * Une ligne d'item d'abonnement (produit)
 * Peut être affichée en tableau ou en carte mobile
 */
export default function SubscriptionItemRow({
  index,
  item,
  products = [],
  error,
  loading = false,
  onRemove,
  onDuplicate,
  onChange,
  selected = false,
  onSelectChange = () => {},
  disabled = false,
  compact = false,
}) {
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const selectedProduct = products.find((p) => p.id === item.product_id);

  // Calcul automatique du total ligne
  const lineTotal = useMemo(() => {
    const quantity = parseFloat(item.quantity) || 0;
    const unitPrice = parseFloat(item.unit_price) || 0;
    return quantity * unitPrice;
  }, [item.quantity, item.unit_price]);

  // Format monétaire
  const formatPrice = (value) => {
    return (parseFloat(value) || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Changement de produit
  const handleProductSelect = (product) => {
    onChange({
      product_id: product.id,
      unit_price: product.price || item.unit_price,
      product_snapshot: {
        id: product.id,
        name: product.name,
        sku: product.sku,
        price_at_subscription: product.price,
      },
    });
    setShowProductDropdown(false);
  };

  // Affichage compact pour mobile
  if (compact) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs text-slate-600 font-semibold">Ligne</div>
          <input type="checkbox" checked={!!selected} onChange={(e) => onSelectChange(e.target.checked)} />
        </div>
        {/* Produit */}
        <div>
          <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">Produit</label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowProductDropdown(!showProductDropdown)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-left text-sm font-medium text-slate-900 hover:border-slate-400 transition flex items-center justify-between"
              disabled={disabled}
            >
              <span>{selectedProduct?.name || 'Sélectionner un produit'}</span>
              <ChevronDown className="w-4 h-4 text-slate-500" />
            </button>
            {showProductDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                {products.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => handleProductSelect(product)}
                    className="w-full text-left px-3 py-2 hover:bg-blue-50 text-sm border-b border-slate-100 last:border-0"
                  >
                    <div className="font-medium text-slate-900">{product.name}</div>
                    <div className="text-xs text-slate-500">{product.sku} — {formatPrice(product.price)} DH</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quantité */}
        <div>
          <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">Quantité</label>
          <input
            type="number"
            min="1"
            step="1"
            value={item.quantity || ''}
            onChange={(e) => onChange({ quantity: e.target.value })}
            disabled={disabled}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-900 disabled:bg-slate-100 disabled:cursor-not-allowed"
          />
        </div>

        {/* Prix unitaire */}
        <div>
          <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">Prix unitaire</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={item.unit_price || ''}
            onChange={(e) => onChange({ unit_price: e.target.value })}
            disabled={disabled}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-900 disabled:bg-slate-100 disabled:cursor-not-allowed"
          />
        </div>

        {/* TVA */}
        <div>
          <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">TVA %</label>
          <input type="number" min="0" max="40" step="0.01" value={item.tax_rate || ''} onChange={(e)=>onChange({ tax_rate: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        </div>

        {/* Total ligne */}
        <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
          <div className="text-xs text-slate-600 uppercase tracking-wider font-semibold">Total ligne</div>
          <div className="text-lg font-semibold text-blue-600 mt-1">{formatPrice(lineTotal)} DH</div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onDuplicate}
            disabled={disabled}
            className="flex-1 px-3 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Copy className="w-4 h-4" />
            Dupliquer
          </button>
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            className="flex-1 px-3 py-2 text-sm font-medium text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Supprimer
          </button>
        </div>

        {error && (
          <div className="text-xs text-red-600 font-medium mt-2">
            {typeof error === 'string'
              ? error
              : error?.product_id?.message || error?.quantity?.message || error?.unit_price?.message || error?.discount?.message || error?.tax_rate?.message}
          </div>
        )}
      </div>
    );
  }

  // Affichage tableau pour desktop
  return (
    <tr className="hover:bg-slate-50 transition">
      <td className="px-4 py-3 text-center text-slate-400">
        <input type="checkbox" checked={!!selected} onChange={(e) => onSelectChange(e.target.checked)} />
      </td>

      {/* Produit */}
      <td className="px-4 py-3">
        <div className="relative inline-block w-full">
          <button
            type="button"
            onClick={() => setShowProductDropdown(!showProductDropdown)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-left text-sm font-medium text-slate-900 hover:border-slate-400 transition flex items-center justify-between"
            disabled={disabled}
          >
            <span className="truncate">{selectedProduct?.name || 'Sélectionner...'}</span>
            <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />
          </button>
          {showProductDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
              {products.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => handleProductSelect(product)}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 text-sm border-b border-slate-100 last:border-0"
                >
                  <div className="font-medium text-slate-900">{product.name}</div>
                  <div className="text-xs text-slate-500">{product.sku} — {formatPrice(product.price)} DH</div>
                </button>
              ))}
            </div>
          )}
          {error && (
            <div className="mt-2 text-xs text-red-600">
              {typeof error === 'string'
                ? error
                : error?.product_id?.message || error?.quantity?.message || error?.unit_price?.message || error?.discount?.message || error?.tax_rate?.message}
            </div>
          )}
        </div>
      </td>

      {/* Quantité */}
      <td className="px-4 py-3 text-right">
        <input
          type="number"
          min="1"
          step="1"
          value={item.quantity || ''}
          onChange={(e) => onChange({ quantity: e.target.value })}
          disabled={disabled}
          className="w-20 px-2 py-1.5 border border-slate-300 rounded text-right text-sm font-medium text-slate-900 disabled:bg-slate-100 disabled:cursor-not-allowed"
        />
      </td>

      {/* Prix unitaire */}
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-1">
          <input
            type="number"
            min="0"
            step="0.01"
            value={item.unit_price || ''}
            onChange={(e) => onChange({ unit_price: e.target.value })}
            disabled={disabled}
            className="w-24 px-2 py-1.5 border border-slate-300 rounded text-right text-sm font-medium text-slate-900 disabled:bg-slate-100 disabled:cursor-not-allowed"
          />
          <span className="text-slate-500 text-sm">DH</span>
        </div>
      </td>

      {/* TVA % */}
      <td className="px-4 py-3 text-right">
        <input
          type="number"
          min="0"
          max="40"
          step="0.01"
          value={item.tax_rate || ''}
          onChange={(e) => onChange({ tax_rate: e.target.value })}
          disabled={disabled}
          className="w-20 px-2 py-1.5 border border-slate-300 rounded text-right text-sm font-medium text-slate-900"
        />
      </td>

      {/* Montant TVA */}
      <td className="px-4 py-3 text-right">
        <div className="text-sm text-slate-700">
          {(() => {
            const q = parseFloat(item.quantity) || 0;
            const p = parseFloat(item.unit_price) || 0;
            const base = q * p - (parseFloat(item.discount) || 0);
            const tax = base * (parseFloat(item.tax_rate) || 0) / 100;
            return `${tax.toLocaleString('fr-FR', { minimumFractionDigits:2 })} DH`;
          })()}
        </div>
      </td>

      {/* Total ligne */}
      <td className="px-4 py-3 text-right">
        <div className="text-sm font-semibold text-slate-900">{formatPrice(lineTotal)} DH</div>
      </td>

      {/* Actions */}
      <td className="px-4 py-3 text-center">
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={onDuplicate}
            disabled={disabled}
            title="Dupliquer cette ligne"
            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded transition disabled:opacity-50"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            title="Supprimer cette ligne"
            className="p-1.5 text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
