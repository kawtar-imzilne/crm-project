import { useEffect, useState } from 'react';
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

  // État local
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  // React Hook Form setup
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

  // Charger les données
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

  // Mise à jour auto de la date de fin quand le type change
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
      tax_rate: 0,
      metadata: {},
    });
  };

  const removeItem = (index) => remove(index);

  const duplicateItem = (index) => {
    const item = items[index];
    if (!item) return;
    append({
      ...item,
      id: undefined,
    });
  };

  const updateItem = (index, updates) => {
    const currentItem = items[index] || {};
    update(index, {
      ...currentItem,
      ...updates,
    });
  };

  // Submission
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
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* HEADER - Style identique à AddLead */}
        <div className="flex justify-between items-center px-6 py-5 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <CreditCard className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {isEditing ? "Modifier l'abonnement" : "Nouvel abonnement"}
              </h2>
              <p className="text-xs text-gray-500">
                {isEditing ? "Mettre à jour les informations de l'abonnement" : "Créer un nouvel abonnement pour un client"}
              </p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 transition text-gray-600"
          >
            ✕
          </button>
        </div>

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 flex items-center gap-3 animate-fadeIn">
            <CheckCircle2 className="text-green-500" size={20} />
            <span className="text-green-700 font-medium">
              Abonnement {isEditing ? 'modifié' : 'créé'} avec succès ✓
            </span>
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
            </div>
          ) : (
            <>
              {/* SECTION 1 - INFORMATIONS GÉNÉRALES */}
              <div className="p-4 rounded-lg border border-gray-200">
                <h3 className="flex items-center gap-2 text-blue-700 font-bold mb-4">
                  <Building2 size={20} />
                  Informations générales
                </h3>

                <div className="grid md:grid-cols-2 gap-4">
                  {/* Client */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Client <span className="text-red-500">*</span>
                    </label>
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                      errors.client_id ? "border-red-400 bg-red-50" : "border-gray-200 bg-white hover:border-indigo-300"
                    }`}>
                      <UserPlus className="text-indigo-500 flex-shrink-0" size={18} />
                      <Controller
                        name="client_id"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full bg-transparent outline-none text-gray-700"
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
                      <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.client_id.message}
                      </p>
                    )}
                    {selectedClient && (
                      <div className="mt-2 p-2 rounded-lg bg-blue-50 border border-blue-200">
                        <p className="text-xs text-blue-900 font-medium">{selectedClient.name}</p>
                        <p className="text-xs text-blue-700">{selectedClient.contact_email}</p>
                      </div>
                    )}
                  </div>

                  {/* Type d'abonnement */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Type d'abonnement <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 hover:border-indigo-300 transition bg-white">
                      <Calendar className="text-green-500 flex-shrink-0" size={18} />
                      <Controller
                        name="type"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full bg-transparent outline-none text-gray-700"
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
              <div className="p-4 rounded-lg border border-green-100">
                <h3 className="flex items-center gap-2 text-green-700 font-bold mb-4">
                  <Calendar size={20} />
                  Période et statut
                </h3>

                <div className="grid md:grid-cols-2 gap-4">
                  {/* Date de début */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Date de début <span className="text-red-500">*</span>
                    </label>
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                      errors.start_date ? "border-red-400 bg-red-50" : "border-gray-200 bg-white hover:border-indigo-300"
                    }`}>
                      <Clock className="text-blue-500 flex-shrink-0" size={18} />
                      <Controller
                        name="start_date"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="date"
                            className="w-full bg-transparent outline-none text-gray-700"
                          />
                        )}
                      />
                    </div>
                    {errors.start_date && (
                      <p className="text-red-500 text-xs mt-1">{errors.start_date.message}</p>
                    )}
                  </div>

                  {/* Date de fin */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Date de fin <span className="text-red-500">*</span>
                    </label>
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                      errors.end_date ? "border-red-400 bg-red-50" : "border-gray-200 bg-white hover:border-indigo-300"
                    }`}>
                      <Clock className="text-red-500 flex-shrink-0" size={18} />
                      <Controller
                        name="end_date"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="date"
                            className="w-full bg-transparent outline-none text-gray-700"
                          />
                        )}
                      />
                    </div>
                    {errors.end_date && (
                      <p className="text-red-500 text-xs mt-1">{errors.end_date.message}</p>
                    )}
                  </div>

                  {/* Statut */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Statut <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 hover:border-indigo-300 transition bg-white">
                      <Tag className="text-purple-500 flex-shrink-0" size={18} />
                      <Controller
                        name="status"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full bg-transparent outline-none text-gray-700"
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
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Renouvellement automatique
                    </label>
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 bg-white">
                      <input
                        type="checkbox"
                        id="auto_renew"
                        {...control.register('auto_renew')}
                        className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                      />
                      <label htmlFor="auto_renew" className="text-sm text-gray-700 cursor-pointer">
                        Activer le renouvellement automatique
                      </label>
                    </div>
                  </div>
                </div>

                {/* Info supplémentaire */}
                <div className="mt-4 bg-indigo-50 rounded-lg p-3">
                  <p className="text-xs text-indigo-700 flex items-center gap-2">
                    <span className="font-bold">ℹ️</span>
                    La date de fin est automatiquement calculée selon le type (Mensuel: +1 mois, Annuel: +1 an)
                  </p>
                </div>
              </div>

              {/* SECTION 3 - PRODUITS */}
              <div className="p-4 rounded-lg border border-purple-100">
                <h3 className="flex items-center gap-2 text-purple-700 font-bold mb-4">
                  <Package size={20} />
                  Produits
                </h3>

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
                  <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {Array.isArray(errors.items)
                      ? 'Veuillez vérifier les produits sélectionnés'
                      : errors.items.message}
                  </p>
                )}
              </div>

              {/* SECTION 4 - NOTES */}
              <div className="p-4 rounded-lg border border-gray-200">
                <h3 className="flex items-center gap-2 text-gray-700 font-bold mb-4">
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
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:border-indigo-300 focus:outline-none transition resize-none"
                    />
                  )}
                />
              </div>
            </>
          )}

          {/* BUTTONS */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-5 py-2 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition disabled:opacity-50"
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