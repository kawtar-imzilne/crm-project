import { useEffect, useState, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, CreditCard, User, Building2, Mail, Phone, Package, Calendar, Tag, Clock, DollarSign, Percent, Calculator, CreditCard as CreditCardIcon, FileText, Loader2, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { createSubscription, updateSubscription } from '../../services/subscriptionService';
import { getClients } from '../../services/clientService';
import { getProducts } from '../../services/productService';
import { useSettings } from "../../context/SettingsContext";
import PLANS from '../../constants/plans';

const SubscriptionFormSchema = z.object({
  client_id: z.string().min(1, 'Client is required'),
  product_id: z.string().min(1, 'Product/Service is required'),
  plan_id: z.string().optional(),
  plan_name: z.string().optional(),
  type: z.enum(['monthly', 'yearly']),
  billing_cycle: z.string().optional(),
  start_date: z.string().min(1, 'Start date is required'),
  source: z.string().optional().default('manual'),
  origin: z.string().optional().default('manual'),
  auto_renew: z.boolean().optional().default(true),
  discount: z.number().min(0).optional().default(0),
  tax: z.number().min(0).optional().default(0),
  total_amount: z.number().min(0).optional().default(0),
  payment_method: z.string().optional(),
  notes: z.string().optional(),
});

export default function SubscriptionForm({ subscription, onClose, onSaved }) {
  const { t, formatCurrency } = useSettings();
  const toast = useToast();
  const isEditing = !!subscription;

  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const defaultEnd = (() => { const d = new Date(); d.setMonth(d.getMonth() + 1); return d.toISOString().split('T')[0]; })();

  const { control, handleSubmit, formState: { errors }, watch, setValue, reset } = useForm({
    resolver: zodResolver(SubscriptionFormSchema),
    defaultValues: {
      client_id: subscription?.client_id?.toString() || subscription?.client?.id?.toString() || '',
      product_id: subscription?.product_id?.toString() || '',
      plan_id: subscription?.plan_id?.toString() || '',
      plan_name: subscription?.plan_name || '',
      type: subscription?.type || 'monthly',
      billing_cycle: subscription?.billing_cycle || 'monthly',
      start_date: subscription?.start_date?.split('T')[0] || today,
      source: subscription?.source || 'manual',
      origin: subscription?.origin || 'manual',
      auto_renew: subscription?.auto_renew ?? true,
      discount: parseFloat(subscription?.discount) || 0,
      tax: parseFloat(subscription?.tax) || 0,
      total_amount: parseFloat(subscription?.total_amount) || 0,
      payment_method: subscription?.payment_method || '',
      notes: subscription?.notes || '',
    },
  });

  const clientId = watch('client_id');
  const productId = watch('product_id');
  const subType = watch('type');
  const discount = watch('discount');
  const tax = watch('tax');
  const startDate = watch('start_date');

  const selectedClient = useMemo(() => clients.find((c) => c.id === parseInt(clientId)), [clients, clientId]);
  const selectedProduct = useMemo(() => products.find((p) => p.id === parseInt(productId)), [products, productId]);

  const basePrice = useMemo(() => {
    const price = selectedProduct?.price || 0;
    if (subType === 'yearly') {
      return selectedProduct?.billing_type === 'monthly' ? price * 12 : price;
    }
    return price;
  }, [selectedProduct, subType]);

  const calculatedTotal = useMemo(() => {
    return Math.max(0, basePrice - (parseFloat(discount) || 0) + (parseFloat(tax) || 0));
  }, [basePrice, discount, tax]);

  const autoEndDate = useMemo(() => {
    if (!startDate) return defaultEnd;
    const end = new Date(startDate);
    if (subType === 'yearly') {
      end.setFullYear(end.getFullYear() + 1);
    } else {
      end.setMonth(end.getMonth() + 1);
    }
    return end.toISOString().split('T')[0];
  }, [startDate, subType]);

  const updateClientFields = (client) => {
    if (client) setValue('client_id', client.id.toString());
  };

  const updateProductFields = (product) => {
    if (product) {
      setValue('product_id', product.id.toString());
      setValue('type', product.billing_type === 'annual' ? 'yearly' : 'monthly');
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [clientsRes, productsRes] = await Promise.all([
          getClients(), getProducts(),
        ]);
        setClients(clientsRes.data?.data || clientsRes.data || []);
        setProducts(productsRes.data?.data || productsRes.data || []);
      } catch (err) {
        console.error('Failed to load form data', err);
        toast.error('Failed to load form data');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    setValue('total_amount', calculatedTotal);
  }, [calculatedTotal, setValue]);

  const onSubmit = async (formData) => {
    setIsSaving(true);
    try {
      const payload = {
        client_id: parseInt(formData.client_id),
        product_id: parseInt(formData.product_id),
        plan_id: formData.plan_id ? parseInt(formData.plan_id) : null,
        plan_name: formData.plan_name,
        type: formData.type,
        billing_cycle: formData.type,
        start_date: formData.start_date,
        source: formData.source,
        origin: formData.origin,
        auto_renew: formData.auto_renew,
        status: 'pending',
        payment_status: 'pending',
        items: [{
          product_id: parseInt(formData.product_id),
          quantity: 1,
          unit_price: basePrice,
          discount: parseFloat(formData.discount) || 0,
          tax_rate: 0,
        }],
        discount: parseFloat(formData.discount) || 0,
        tax: parseFloat(formData.tax) || 0,
        total_amount: calculatedTotal,
        payment_method: formData.payment_method,
        notes: formData.notes,
      };

      if (isEditing) {
        await updateSubscription(subscription.id, payload);
      } else {
        await createSubscription(payload);
      }
      setSuccess(true);
      toast.success(isEditing ? t('subscriptions.updated_success') : t('subscriptions.created_success'));
      setTimeout(() => {
        if (onSaved) onSaved();
        onClose();
      }, 1200);
    } catch (err) {
      console.error('Save error', err);
      toast.error(err.response?.data?.message || 'Error saving subscription');
    } finally {
      setIsSaving(false);
    }
  };

  const InputWrapper = ({ children, label, required, error, icon: Icon }) => (
    <div>
      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 block">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 transition-all ${
        error ? 'border-red-400 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-500'
      }`}>
        {Icon && <Icon className="text-indigo-500 flex-shrink-0" size={18} />}
        {children}
      </div>
      {error && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle size={12} />{error}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-4xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center px-6 py-5 bg-gradient-to-r from-indigo-600 to-blue-600 border-b border-gray-200 dark:border-slate-700 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <CreditCard className="text-white" size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {isEditing ? t('subscriptions.edit_title') : 'New Subscription'}
              </h2>
              <p className="text-xs text-white/70">
                {isEditing ? t('subscriptions.edit_subtitle') : 'Create a new subscription for a customer'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 transition text-white/80 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {success && (
          <div className="bg-emerald-50 dark:bg-emerald-900/30 border-b border-emerald-200 dark:border-emerald-800 px-6 py-3 flex items-center gap-3">
            <CheckCircle2 className="text-emerald-600" size={20} />
            <span className="text-emerald-700 dark:text-emerald-300 font-medium">
              {isEditing ? 'Subscription updated successfully' : 'Subscription created successfully'}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-5">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
            </div>
          ) : (
            <>
              <div className="bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                <h3 className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-bold mb-4 text-sm uppercase tracking-wide">
                  <User size={16} /> Customer Information
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <InputWrapper label="Customer" required error={errors.client_id?.message} icon={User}>
                    <Controller name="client_id" control={control} render={({ field }) => (
                      <select {...field} onChange={(e) => { field.onChange(e); updateClientFields(clients.find(c => c.id === parseInt(e.target.value))); }} className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200">
                        <option value="">Select a customer</option>
                        {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    )} />
                  </InputWrapper>

                  <InputWrapper label="Company" icon={Building2}>
                    <input type="text" value={selectedClient?.company || selectedClient?.name || ''} readOnly className="w-full bg-transparent outline-none text-gray-500 dark:text-gray-400 text-sm" placeholder="Auto-filled" />
                  </InputWrapper>

                  <InputWrapper label="Email" icon={Mail}>
                    <input type="text" value={selectedClient?.contact_email || selectedClient?.email || ''} readOnly className="w-full bg-transparent outline-none text-gray-500 dark:text-gray-400 text-sm" placeholder="Auto-filled" />
                  </InputWrapper>

                  <InputWrapper label="Phone" icon={Phone}>
                    <input type="text" value={selectedClient?.phone || selectedClient?.contact_phone || ''} readOnly className="w-full bg-transparent outline-none text-gray-500 dark:text-gray-400 text-sm" placeholder="Auto-filled" />
                  </InputWrapper>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                <h3 className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold mb-4 text-sm uppercase tracking-wide">
                  <Package size={16} /> Subscription Information
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <InputWrapper label="Product / Service" required error={errors.product_id?.message} icon={Package}>
                    <Controller name="product_id" control={control} render={({ field }) => (
                      <select {...field} onChange={(e) => { field.onChange(e); updateProductFields(products.find(p => p.id === parseInt(e.target.value))); }} className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200">
                        <option value="">Select a product</option>
                        {products.filter(p => p.status !== 'inactive').map((p) => <option key={p.id} value={p.id}>{p.name} - {formatCurrency(p.price)}</option>)}
                      </select>
                    )} />
                  </InputWrapper>

                  <InputWrapper label="Plan Name" icon={Tag}>
                    <Controller name="plan_name" control={control} render={({ field }) => (
                      <select {...field} className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200">
                        <option value="">{t('common.select')}</option>
                        {PLANS.map(p => (
                          <option key={p} value={p}>{t('plans.' + p)}</option>
                        ))}
                      </select>
                    )} />
                  </InputWrapper>

                  <InputWrapper label="Billing Cycle" icon={Calendar}>
                    <Controller name="type" control={control} render={({ field }) => (
                      <select {...field} className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200">
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Annual</option>
                      </select>
                    )} />
                  </InputWrapper>

                  <InputWrapper label="Start Date" required error={errors.start_date?.message} icon={Clock}>
                    <Controller name="start_date" control={control} render={({ field }) => (
                      <input {...field} type="date" className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200" />
                    )} />
                  </InputWrapper>

                  <div className="md:col-span-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-3">
                    <p className="text-xs text-indigo-700 dark:text-indigo-300">
                      <strong>Auto-calculated dates:</strong> End Date = {autoEndDate} | Renewal Date = {autoEndDate}
                    </p>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                      Status and Payment Status are automatically managed based on payment and dates.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                <h3 className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold mb-4 text-sm uppercase tracking-wide">
                  <DollarSign size={16} /> Pricing
                </h3>
                <div className="grid md:grid-cols-4 gap-4">
                  <InputWrapper label="Price" icon={DollarSign}>
                    <input type="text" value={formatCurrency(basePrice)} readOnly className="w-full bg-transparent outline-none font-semibold text-gray-800 dark:text-gray-200 text-sm" />
                  </InputWrapper>

                  <InputWrapper label="Discount" icon={Percent}>
                    <Controller name="discount" control={control} render={({ field }) => (
                      <input {...field} type="number" min="0" step="0.01" onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)} className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200" />
                    )} />
                  </InputWrapper>

                  <InputWrapper label="Tax (TVA)" icon={Calculator}>
                    <Controller name="tax" control={control} render={({ field }) => (
                      <input {...field} type="number" min="0" step="0.01" onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)} className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200" />
                    )} />
                  </InputWrapper>

                  <InputWrapper label="Total Amount" icon={CreditCardIcon}>
                    <input type="text" value={formatCurrency(calculatedTotal)} readOnly className="w-full bg-transparent outline-none font-bold text-indigo-700 dark:text-indigo-400" />
                  </InputWrapper>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                <h3 className="flex items-center gap-2 text-purple-700 dark:text-purple-400 font-bold mb-4 text-sm uppercase tracking-wide">
                  <CreditCardIcon size={16} /> Payment Information
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <InputWrapper label="Payment Method" icon={CreditCardIcon}>
                    <Controller name="payment_method" control={control} render={({ field }) => (
                      <select {...field} className="w-full bg-transparent outline-none text-gray-700 dark:text-gray-200">
                        <option value="">Select method</option>
                        <option value="cash">Cash</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="card">Card</option>
                        <option value="stripe">Stripe</option>
                        <option value="paypal">PayPal</option>
                        <option value="check">Check</option>
                      </select>
                    )} />
                  </InputWrapper>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                <h3 className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-bold mb-4 text-sm uppercase tracking-wide">
                  <FileText size={16} /> Internal Notes
                </h3>
                <Controller name="notes" control={control} render={({ field }) => (
                  <textarea {...field} rows="3" placeholder="Add internal notes..." className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-700 rounded-xl text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:border-indigo-300 dark:focus:border-indigo-500 focus:outline-none transition resize-none bg-white dark:bg-slate-900" />
                )} />
              </div>
            </>
          )}
        </form>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/80 flex-shrink-0">
          <button type="button" onClick={onClose} disabled={isSaving} className="px-5 py-2.5 border-2 border-gray-300 dark:border-slate-600 rounded-xl font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition disabled:opacity-50">
            Cancel
          </button>
          <button type="submit" disabled={isSaving || isLoading} onClick={handleSubmit(onSubmit)} className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center gap-2">
            {isSaving ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
            ) : (
              <><Save size={18} /> {isEditing ? 'Update' : 'Create'} Subscription</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
