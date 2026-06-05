import { useEffect, useState } from 'react';
import ProductSearch from '../../components/ProductSearch';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, CreditCard, AlertCircle, CheckCircle2, Loader2, Plus, Building2, Calendar, Tag, Clock, UserPlus, Package } from 'lucide-react';
import { SubscriptionFormSchema } from './schemas/subscriptionValidation';
import { useToast } from '../../hooks/useToast';
import { createSubscription, updateSubscription } from '../../services/subscriptionService';
import { getClients } from '../../services/clientService';
import { getProducts } from '../../services/productService';
import SubscriptionItemsTable from './components/SubscriptionItemsTable';

/**
 * Formulaire moderne pour créer/modifier un abonnement
 * Avec gestion dynamique des items (produits)
 */
export default function SubscriptionForm({ subscription, onClose, onSaved }) {
  const toast = useToast();
  const isEditing = !!subscription;

  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [templates, setTemplates] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('subscription_templates') || '[]');
    } catch { return []; }
  });
  const [templateName, setTemplateName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(SubscriptionFormSchema),
    defaultValues: {
      client_id: subscription?.client_id || subscription?.client?.id || '',
      items: subscription?.items || subscription?.subscription_items || [],
      type: subscription?.type || 'monthly',
      status: subscription?.status || 'active',
      start_date: subscription?.start_date?.split('T')[0] || new Date().toISOString().split('T')[0],
      end_date: subscription?.end_date?.split('T')[0] || getDefaultEndDate(),
      auto_renew: subscription?.auto_renew !== false,
      notes: subscription?.notes || '',
    },
  });

  const {
    fields: items,
    append,
    remove,
    update,
  } = useFieldArray({
    control,
    name: 'items',
  });

  const clientId = watch('client_id');
  const startDate = watch('start_date');
  const subType = watch('type');

  // Ensure items have a rowKey for selection/pagination tracking
  useEffect(() => {
    if (!items || items.length === 0) return;
    const need = items.some(it => !it.rowKey);
    if (need) {
      setValue('items', items.map(it => ({ ...it, rowKey: it.rowKey || `r_init_${Date.now()}_${Math.random().toString(36).slice(2,6)}` })), { shouldDirty: true });
    }
  }, [items, setValue]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [clientsRes, productsRes] = await Promise.all([
          getClients(),
          getProducts(),
        ]);
        setClients(clientsRes.data?.data || clientsRes.data || []);
        setProducts(productsRes.data?.data || productsRes.data || []);
      } catch (err) {
        console.error('Erreur chargement données:', err);
        toast.error('Erreur lors du chargement des données');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [toast]);

  useEffect(() => {
    const endDate = new Date(startDate);
    if (subType === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }
    setValue('end_date', endDate.toISOString().split('T')[0]);
  }, [startDate, subType, setValue]);

  const addItem = () => {
    append({
      product_id: products[0]?.id || '',
      quantity: 1,
      unit_price: products[0]?.price || 0,
      discount: 0,
      tax_rate: products[0]?.tax_rate || products[0]?.tax || 0,
      category: products[0]?.category || 'Général',
      rowKey: `r_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,
      metadata: {},
    });
  };

  const addProductItem = (product) => {
    append({
      rowKey: `r_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,
      product_id: product.id,
      quantity: 1,
      unit_price: product.price || 0,
      discount: 0,
      tax_rate: product.tax_rate || product.tax || 0,
      category: product.category || 'Général',
      product_snapshot: { id: product.id, name: product.name, sku: product.sku, price_at_subscription: product.price },
    });
  };

  const removeItem = (index) => remove(index);
  const duplicateItem = (index) => {
    const item = items[index];
    if (!item) return;
    append({ ...item, id: undefined });
  };
  const updateItem = (index, updates) => {
    const currentItem = items[index] || {};
    update(index, { ...currentItem, ...updates });
  };

  // Templates
  const saveTemplate = () => {
    if (!templateName) return toast.error('Donnez un nom au modèle');
    const snapshot = items.map((it) => ({
      product_id: it.product_id,
      quantity: it.quantity,
      unit_price: it.unit_price,
      discount: it.discount || 0,
      tax_rate: it.tax_rate || 0,
      category: it.category || 'Général',
      product_snapshot: it.product_snapshot || {},
    }));
    const next = [...templates.filter(t => t.name !== templateName), { name: templateName, items: snapshot }];
    setTemplates(next);
    localStorage.setItem('subscription_templates', JSON.stringify(next));
    toast.success('Modèle enregistré');
  };

  const loadTemplate = (name) => {
    setSelectedTemplate(name);
    const t = templates.find((x) => x.name === name);
    if (!t) return;
    setValue('items', t.items.map(it => ({ ...it, rowKey: `r_tpl_${Date.now()}_${Math.random().toString(36).slice(2,6)}` })), { shouldDirty: true });
    toast.success(`Modèle ${name} chargé`);
  };

  const deleteSelectedTemplate = () => {
    if (!selectedTemplate) return toast.error('Sélectionnez un modèle à supprimer');
    const next = templates.filter(t => t.name !== selectedTemplate);
    setTemplates(next);
    localStorage.setItem('subscription_templates', JSON.stringify(next));
    setSelectedTemplate('');
    toast.success('Modèle supprimé');
  };

  // CSV import/export
  const handleImportCSV = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const rows = lines.map(line => line.split(','));
      // Assume header present
      const header = rows[0].map(h => h.trim().toLowerCase());
      const data = rows.slice(1).map(cols => {
        const row = {};
        header.forEach((h, i) => row[h] = (cols[i] || '').trim());
        return row;
      });
      data.forEach(row => {
        // try find product
        const found = products.find(p => p.name === row.nom_produit || p.sku === row.nom_produit || p.sku === (row.sku || ''));
        append({
          rowKey: `r_csv_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,
          product_id: found?.id || '',
          quantity: parseFloat(row.quantite || row.quantity || 1) || 1,
          unit_price: parseFloat(row.prix_unitaire || row.unit_price || row.price) || (found?.price || 0),
          discount: 0,
          tax_rate: parseFloat(row.tva || row.tax_rate) || (found?.tax_rate || found?.tax || 0),
          category: found?.category || row.categorie || 'Général',
          product_snapshot: found ? { id: found.id, name: found.name, sku: found.sku } : { name: row.nom_produit },
        });
      });
      toast.success('CSV importé');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportCSV = (itemsToExport) => {
    const header = ['nom_produit','sku','quantite','prix_unitaire','tva_percent','montant_tva','total_ligne'];
    const lines = [header.join(',')];
    itemsToExport.forEach(it => {
      const name = it.product_snapshot?.name || it.product_name || '';
      const sku = it.product_snapshot?.sku || '';
      const q = it.quantity || 0;
      const p = it.unit_price || 0;
      const tr = it.tax_rate || 0;
      const lineTotal = (parseFloat(q) * parseFloat(p)) || 0;
      const taxAmount = lineTotal * (parseFloat(tr)/100);
      lines.push([`"${name.replace(/"/g,'""') }"`, sku, q, p, tr, taxAmount.toFixed(2), (lineTotal+taxAmount).toFixed(2)].join(','));
    });
    const csv = lines.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscription_items_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onSubmit = async (formData) => {
    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        items: formData.items.map((item) => ({
          product_id: item.product_id,
          quantity: parseFloat(item.quantity),
          unit_price: parseFloat(item.unit_price),
          discount: parseFloat(item.discount) || 0,
          tax_rate: parseFloat(item.tax_rate) || 0,
          metadata: item.metadata || {},
        })),
      };
      if (isEditing) {
        await updateSubscription(subscription.id, payload);
      } else {
        await createSubscription(payload);
      }
      setSuccess(true);
      setTimeout(() => {
        if (onSaved) onSaved();
        onClose();
      }, 1500);
    } catch (err) {
      console.error('Erreur submission:', err);
      const message = err.response?.data?.message || 'Erreur lors de l\'enregistrement';
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const selectedClient = clients.find((c) => c.id === parseInt(clientId));

  return (
    <div className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-5xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* HEADER */}
        <div className="flex justify-between items-center px-6 py-5 bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-slate-800 dark:to-slate-900 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 dark:bg-indigo-500 rounded-lg flex items-center justify-center">
              <CreditCard className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {isEditing ? "Modifier l'abonnement" : "Nouvel abonnement"}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {isEditing ? "Mettre à jour les informations de l'abonnement" : "Créer un nouvel abonnement pour un client"}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 dark:hover:bg-slate-700 transition text-gray-600 dark:text-gray-400"
          >
            ✕
          </button>
        </div>

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="bg-green-50 dark:bg-green-900/30 border-l-4 border-green-500 p-4 flex items-center gap-3 animate-fadeIn">
            <CheckCircle2 className="text-green-500" size={20} />
            <span className="text-green-700 dark:text-green-300 font-medium">
              Abonnement {isEditing ? 'modifié' : 'créé'} avec succès ✓
            </span>
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin" />
            </div>
          ) : (
            <>
              {/* SECTION 1 - INFOS GÉNÉRALES */}
              <div className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                <h3 className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-bold mb-4">
                  <Building2 size={20} />
                  Informations générales
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Client */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                      Client <span className="text-red-500">*</span>
                    </label>
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                      errors.client_id ? "border-red-400 dark:border-red-600 bg-red-50 dark:bg-red-900/20" : "border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-500"
                    }`}>
                      <UserPlus className="text-indigo-500 flex-shrink-0" size={18} />
                      <Controller
                        name="client_id"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200"
                          >
                            <option value="">Sélectionner un client</option>
                            {clients.map((client) => (
                              <option key={client.id} value={client.id}>
                                {client.name}
                              </option>
                            ))}
                          </select>
                        )}
                      />
                    </div>
                    {errors.client_id && (
                      <p className="text-red-500 dark:text-red-400 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.client_id.message}
                      </p>
                    )}
                    {selectedClient && (
                      <div className="mt-2 p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800">
                        <p className="text-xs text-blue-900 dark:text-blue-300 font-medium">{selectedClient.name}</p>
                        <p className="text-xs text-blue-700 dark:text-blue-400">{selectedClient.contact_email}</p>
                      </div>
                    )}
                  </div>

                  {/* Type d'abonnement */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                      Type d'abonnement <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500 transition bg-white dark:bg-slate-900">
                      <Calendar className="text-green-500 flex-shrink-0" size={18} />
                      <Controller
                        name="type"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200"
                          >
                            <option value="monthly">📅 Mensuel</option>
                            <option value="yearly">📆 Annuel</option>
                          </select>
                        )}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2 - PÉRIODE ET STATUT */}
              <div className="p-4 rounded-lg border border-green-100 dark:border-green-900/30">
                <h3 className="flex items-center gap-2 text-green-700 dark:text-green-400 font-bold mb-4">
                  <Calendar size={20} />
                  Période et statut
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Date début */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                      Date de début <span className="text-red-500">*</span>
                    </label>
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                      errors.start_date ? "border-red-400 dark:border-red-600 bg-red-50 dark:bg-red-900/20" : "border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-500"
                    }`}>
                      <Clock className="text-blue-500 flex-shrink-0" size={18} />
                      <Controller
                        name="start_date"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="date"
                            className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200"
                          />
                        )}
                      />
                    </div>
                    {errors.start_date && <p className="text-red-500 dark:text-red-400 text-xs mt-1">{errors.start_date.message}</p>}
                  </div>

                  {/* Date fin */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                      Date de fin <span className="text-red-500">*</span>
                    </label>
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                      errors.end_date ? "border-red-400 dark:border-red-600 bg-red-50 dark:bg-red-900/20" : "border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-500"
                    }`}>
                      <Clock className="text-red-500 flex-shrink-0" size={18} />
                      <Controller
                        name="end_date"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="date"
                            className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200"
                          />
                        )}
                      />
                    </div>
                    {errors.end_date && <p className="text-red-500 dark:text-red-400 text-xs mt-1">{errors.end_date.message}</p>}
                  </div>

                  {/* Statut */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                      Statut <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500 transition bg-white dark:bg-slate-900">
                      <Tag className="text-purple-500 flex-shrink-0" size={18} />
                      <Controller
                        name="status"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200"
                          >
                            <option value="active">🟢 Actif</option>
                            <option value="pending">🟡 En attente</option>
                            <option value="expired">🔴 Expiré</option>
                            <option value="cancelled">⚫ Annulé</option>
                          </select>
                        )}
                      />
                    </div>
                  </div>

                  {/* Auto-renew */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                      Renouvellement automatique
                    </label>
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                      <input
                        type="checkbox"
                        id="auto_renew"
                        {...control.register('auto_renew')}
                        className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                      />
                      <label htmlFor="auto_renew" className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                        Activer le renouvellement automatique
                      </label>
                    </div>
                  </div>
                </div>
                <div className="mt-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg p-3">
                  <p className="text-xs text-indigo-700 dark:text-indigo-300 flex items-center gap-2">
                    <span className="font-bold">ℹ️</span>
                    La date de fin est automatiquement calculée selon le type (Mensuel: +1 mois, Annuel: +1 an)
                  </p>
                </div>
              </div>

              {/* SECTION 3 - PRODUITS */}
              <div className="p-4 rounded-lg border border-purple-100 dark:border-purple-900/30">
                <h3 className="flex items-center gap-2 text-purple-700 dark:text-purple-400 font-bold mb-4">
                  <Package size={20} />
                  Produits
                </h3>
                <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1">
                    <ProductSearch products={products} onSelect={addProductItem} />
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => document.getElementById('import-csv')?.click()} className="px-3 py-2 bg-white border rounded-lg">Importer CSV</button>
                    <input id="import-csv" type="file" accept="text/csv" onChange={(e) => handleImportCSV(e)} className="hidden" />
                    <button type="button" onClick={() => handleExportCSV(items)} className="px-3 py-2 bg-white border rounded-lg">Exporter CSV</button>
                    <div className="flex items-center gap-2">
                      <input type="text" value={templateName} onChange={(e) => setTemplateName(e.target.value)} placeholder="Nom modèle" className="px-3 py-2 border rounded-lg" />
                      <button type="button" onClick={saveTemplate} className="px-3 py-2 bg-indigo-600 text-white rounded-lg">Enregistrer modèle</button>
                      <select value={selectedTemplate} onChange={(e) => loadTemplate(e.target.value)} className="px-2 py-2 border rounded-lg">
                        <option value="">Charger modèle</option>
                        {templates.map((t, idx) => (
                          <option key={idx} value={t.name}>{t.name}</option>
                        ))}
                      </select>
                      <button type="button" onClick={deleteSelectedTemplate} className="px-2 py-2 border rounded-lg">Supprimer modèle</button>
                    </div>
                  </div>
                </div>

                <SubscriptionItemsTable
                  items={items}
                  products={products}
                  loading={isLoading}
                  errors={errors.items}
                  onAddItem={addItem}
                  onRemoveItem={removeItem}
                  onDuplicateItem={duplicateItem}
                  onItemChange={updateItem}
                  disabled={isSaving}
                />
                {errors.items && (
                  <p className="text-red-500 dark:text-red-400 text-xs mt-2 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {Array.isArray(errors.items) ? 'Veuillez vérifier les produits sélectionnés' : errors.items.message}
                  </p>
                )}
              </div>

              {/* SECTION 4 - NOTES */}
              <div className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                <h3 className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-bold mb-4">
                  <Tag size={20} />
                  Notes internes
                </h3>
                <Controller
                  name="notes"
                  control={control}
                  render={({ field }) => (
                    <textarea
                      {...field}
                      rows="3"
                      placeholder="Notes, conditions spéciales, etc."
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-700 rounded-lg text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:border-indigo-300 dark:focus:border-indigo-500 focus:outline-none transition resize-none bg-white dark:bg-slate-900"
                    />
                  )}
                />
              </div>
            </>
          )}

          {/* BUTTONS */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-5 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSaving || isLoading}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  {isEditing ? "Modification..." : "Enregistrement..."}
                </>
              ) : (
                <>
                  <CheckCircle2 size={18} />
                  {isEditing ? "Modifier" : "Enregistrer"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

function getDefaultEndDate() {
  const date = new Date();
  date.setMonth(date.getMonth() + 1);
  return date.toISOString().split('T')[0];
}