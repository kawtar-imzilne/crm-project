import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Copy, GripVertical } from 'lucide-react';
import { useSettings } from "../../../context/SettingsContext";
import SubscriptionItemRow from './SubscriptionItemRow';

export default function SubscriptionItemsTable({
  items = [],
  products = [],
  loading = false,
  errors = {},
  onAddItem,
  onRemoveItem,
  onDuplicateItem,
  onItemChange,
  onReorder,
  disabled = false,
}) {
  const { t, formatDate, formatCurrency, formatDateTime, formatNumber } = useSettings();
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;
  const [selectedKeys, setSelectedKeys] = useState(new Set());

  const totals = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        const quantity = parseFloat(item.quantity) || 0;
        const unitPrice = parseFloat(item.unit_price) || 0;
        const itemTotal = quantity * unitPrice;
        const discount = parseFloat(item.discount) || 0;
        const discountedTotal = itemTotal - discount;

        const taxAmount = discountedTotal * (parseFloat(item.tax_rate) || 0) / 100;
        return {
          subtotal: acc.subtotal + itemTotal,
          discount: acc.discount + discount,
          subtotalAfterDiscount: acc.subtotalAfterDiscount + discountedTotal,
          tax: acc.tax + taxAmount,
          total: acc.total + discountedTotal + taxAmount,
        };
      },
      { subtotal: 0, discount: 0, subtotalAfterDiscount: 0, tax: 0, total: 0 }
    );
  }, [items]);

  const groupSubtotals = useMemo(() => {
    const map = {};
    items.forEach(item => {
      const cat = item.category || t('subscriptions.default_category');
      const quantity = parseFloat(item.quantity) || 0;
      const unitPrice = parseFloat(item.unit_price) || 0;
      const itemTotal = quantity * unitPrice - (parseFloat(item.discount) || 0);
      map[cat] = (map[cat] || 0) + itemTotal;
    });
    return map;
  }, [items, t]);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-8">
        <div className="text-center">
          <div className="mx-auto w-14 h-14 rounded-full bg-slate-200 flex items-center justify-center mb-4">
            <svg className="w-7 h-7 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m0 0L4 7m8 4v10l8-4v-10M4 7v10l8 4" />
            </svg>
          </div>
          <p className="text-slate-900 font-semibold mb-2">{t('subscriptions.no_products_selected')}</p>
          <p className="text-slate-500 text-sm mb-4">{t('subscriptions.add_product_hint')}</p>
          <button
            type="button"
            onClick={onAddItem}
            disabled={disabled}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            {t('subscriptions.add_product')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          {selectedKeys.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm">{selectedKeys.size} {t('subscriptions.selected')}</span>
              <button onClick={() => {
                const indexes = items.map((it,idx) => ({ key: it.rowKey || `i_${idx}`, idx }));
                const toRemove = indexes.filter(i => selectedKeys.has(i.key)).map(i => i.idx).sort((a,b)=>b-a);
                toRemove.forEach(i => onRemoveItem(i));
                setSelectedKeys(new Set());
              }} className="px-2 py-1 bg-red-600 text-white rounded">{t('common.delete')}</button>
              <button onClick={() => {
                const percent = parseFloat(prompt(t('subscriptions.discount_percent_prompt'), '10')) || 0;
                if (!percent) return;
                items.forEach((it, idx) => { if (selectedKeys.has(it.rowKey)) {
                  const quantity = parseFloat(it.quantity) || 0; const unitPrice = parseFloat(it.unit_price) || 0;
                  const discount = ((quantity * unitPrice) * percent / 100);
                  onItemChange(idx, { discount: (parseFloat(it.discount || 0) + discount) });
                }});
              }} className="px-2 py-1 bg-amber-500 text-white rounded">{t('subscriptions.apply_discount')}</button>
              <button onClick={() => {
                items.forEach((it, idx) => { if (selectedKeys.has(it.rowKey)) onItemChange(idx, { quantity: (parseFloat(it.quantity)||0) + 1 }); });
              }} className="px-2 py-1 bg-blue-600 text-white rounded">+1 {t('common.qty')}</button>
            </div>
          )}
        </div>
        <div className="text-sm text-slate-500">{t('common.page')} {currentPage} / {Math.max(1, Math.ceil(items.length / pageSize))}</div>
      </div>
      <div className="hidden sm:block overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider w-10">
                <input type="checkbox" className="rounded" onChange={(e) => {
                  const start = (currentPage - 1) * pageSize;
                  const pageItems = items.slice(start, start + pageSize);
                  if (e.target.checked) {
                    const next = new Set(selectedKeys);
                    pageItems.forEach(it => next.add(it.rowKey));
                    setSelectedKeys(next);
                  } else {
                    const next = new Set(selectedKeys);
                    pageItems.forEach(it => next.delete(it.rowKey));
                    setSelectedKeys(next);
                  }
                }} checked={(() => {
                  const start = (currentPage - 1) * pageSize;
                  const pageItems = items.slice(start, start + pageSize);
                  if (pageItems.length === 0) return false;
                  return pageItems.every(it => selectedKeys.has(it.rowKey));
                })()} />
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">{t('common.product')}</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider w-24">{t('common.qty')}</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider w-32">{t('common.unit_price')}</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider w-20">{t('subscriptions.vat_percent')}</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider w-32">{t('subscriptions.vat_amount')}</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider w-32">{t('subscriptions.line_total')}</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider w-24">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {(() => {
              const start = (currentPage - 1) * pageSize;
              const paged = items.slice(start, start + pageSize);
              return paged.map((item, idx) => {
                const realIndex = start + idx;
                return (
                  <SubscriptionItemRow
                    key={item.rowKey || realIndex}
                    index={realIndex}
                    item={item}
                    products={products}
                    selected={selectedKeys.has(item.rowKey)}
                    onSelectChange={(checked) => {
                      const next = new Set(selectedKeys);
                      if (checked) next.add(item.rowKey); else next.delete(item.rowKey);
                      setSelectedKeys(next);
                    }}
                    error={errors[realIndex]}
                    loading={loading}
                    onRemove={() => onRemoveItem(realIndex)}
                    onDuplicate={() => onDuplicateItem(realIndex)}
                    onChange={(updates) => onItemChange(realIndex, updates)}
                    disabled={disabled}
                  />
                );
              });
            })()}
          </tbody>
        </table>
      </div>

      <div className="sm:hidden space-y-3">
        {items.map((item, index) => (
          <div key={item.rowKey || index} className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
            <SubscriptionItemRow
              index={index}
              item={item}
              products={products}
              error={errors[index]}
              loading={loading}
              onRemove={() => onRemoveItem(index)}
              onDuplicate={() => onDuplicateItem(index)}
              onChange={(updates) => onItemChange(index, updates)}
              selected={selectedKeys.has(item.rowKey)}
              onSelectChange={(v) => {
                const next = new Set(selectedKeys);
                if (v) next.add(item.rowKey); else next.delete(item.rowKey);
                setSelectedKeys(next);
              }}
              disabled={disabled}
              compact
            />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">{t('subscriptions.subtotal')}</span>
            <span className="font-semibold text-slate-900">{formatCurrency(totals.subtotal)}</span>
          </div>
          {totals.discount > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{t('subscriptions.discount')}</span>
              <span className="font-semibold text-emerald-600">-{formatCurrency(totals.discount)}</span>
            </div>
          )}
          <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-sm">
            <span className="text-slate-600">{t('subscriptions.after_discount')}</span>
            <span className="font-semibold text-slate-900">{formatCurrency(totals.subtotalAfterDiscount)}</span>
          </div>
          {totals.tax > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{t('subscriptions.taxes')}</span>
              <span className="font-semibold text-slate-900">{formatCurrency(totals.tax)}</span>
            </div>
          )}
          <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-base font-semibold">
            <span className="text-slate-900">{t('common.total')}</span>
            <span className="text-blue-600 text-lg">{formatCurrency(totals.total)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentPage((p) => Math.max(1, p-1))} className="px-3 py-1 border rounded" disabled={currentPage===1}>{t('common.previous')}</button>
          <button onClick={() => setCurrentPage((p) => Math.min(Math.ceil(items.length/pageSize), p+1))} className="px-3 py-1 border rounded" disabled={currentPage===Math.ceil(items.length/pageSize)}>{t('common.next')}</button>
        </div>
        <div className="text-sm text-slate-500">{t('common.showing')} {Math.min(items.length, pageSize)} / {items.length} {t('common.items')} — {t('common.page')} {currentPage} / {Math.max(1, Math.ceil(items.length / pageSize))}</div>
      </div>
      <button
        type="button"
        onClick={onAddItem}
        disabled={disabled}
        className="w-full px-4 py-3 border border-dashed border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 hover:border-slate-400 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4" />
        {t('subscriptions.add_product')}
      </button>
    </div>
  );
}
