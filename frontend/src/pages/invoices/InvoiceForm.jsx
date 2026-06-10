import { useState, useEffect } from 'react';
import { createInvoice, updateInvoice } from '../../services/invoiceService';
import { getClients } from '../../services/clientService';
import { getProducts } from '../../services/productService';
import { UserPlus, Building2, Calendar, Tag, CheckCircle, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";

export default function InvoiceForm({ invoice, onClose, onRefresh }) {
  const { t, formatDate, formatCurrency, formatDateTime, formatNumber } = useSettings();
  const [form, setForm] = useState({
    client_id: '',
    issued_date: new Date().toISOString().split('T')[0],
    due_date: '',
    status: 'pending',
    items: [{ product_id: '', quantity: 1, price: 0 }]
  });
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [total, setTotal] = useState(0);
  const isEditing = !!invoice;

  useEffect(() => {
    getClients().then(res => setClients(res.data.data));
    getProducts().then(res => setProducts(res.data.data));
    if (invoice) {
      setForm({
        client_id: invoice.client_id,
        issued_date: invoice.issued_date,
        due_date: invoice.due_date,
        status: invoice.status,
        items: invoice.items.map(it => ({ product_id: it.product_id, quantity: it.quantity, price: it.price }))
      });
      setTotal(invoice.total_amount);
    }
  }, [invoice]);

  const updateTotal = (items) => {
    const newTotal = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    setTotal(newTotal);
  };

  const handleItemChange = (idx, field, value) => {
    const newItems = [...form.items];
    newItems[idx][field] = value;
    if (field === 'product_id') {
      const product = products.find(p => p.id == value);
      if (product) newItems[idx].price = product.price;
    }
    setForm({...form, items: newItems});
    updateTotal(newItems);
  };

  const addItem = () => {
    setForm({...form, items: [...form.items, { product_id: '', quantity: 1, price: 0 }]});
  };

  const removeItem = (idx) => {
    const newItems = form.items.filter((_, i) => i !== idx);
    setForm({...form, items: newItems});
    updateTotal(newItems);
  };

  const validate = () => {
    const newErrors = {};
    if (!form.client_id) newErrors.client_id = t('invoices.client_required');
    if (!form.due_date) newErrors.due_date = t('invoices.due_date_required');
    if (form.items.length === 0 || form.items.every(item => !item.product_id)) newErrors.items = t('invoices.product_required');
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setLoading(true);
    try {
      const data = { ...form, total_amount: total };
      if (invoice) {
        await updateInvoice(invoice.id, data);
      } else {
        await createInvoice(data);
      }
      setSuccess(true);
      setTimeout(() => {
        onRefresh();
        onClose();
      }, 1500);
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || t('invoices.save_error') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-auto">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex justify-between items-center px-6 py-5 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <UserPlus className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">{isEditing ? t('invoices.edit_title') : t('invoices.new_title')}</h2>
              <p className="text-xs text-gray-500">{isEditing ? t('invoices.edit_subtitle') : t('invoices.new_subtitle')}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 transition text-gray-600">✕</button>
        </div>

        {success && <div className="bg-green-50 border-l-4 border-green-500 p-4 flex items-center gap-3 animate-fadeIn"><CheckCircle className="text-green-500" size={20} /><span className="text-green-700 font-medium">{isEditing ? t('invoices.updated_success') : t('invoices.created_success')} ✓</span></div>}
        {errors.submit && <div className="bg-red-50 border-l-4 border-red-500 p-4 flex items-center gap-3"><AlertCircle className="text-red-500" size={20} /><span className="text-red-700">{errors.submit}</span></div>}

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">{t('invoices.client_column')} *</label>
            <select value={form.client_id} onChange={e => setForm({...form, client_id: e.target.value})} className="w-full p-2 border rounded-lg">
              <option value="">{t('invoices.select_client')}</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {errors.client_id && <p className="text-red-500 text-xs mt-1">{errors.client_id}</p>}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">{t('invoices.issue_date')}</label>
              <input type="date" value={form.issued_date} onChange={e => setForm({...form, issued_date: e.target.value})} className="w-full p-2 border rounded-lg" />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">{t('invoices.due_date')} *</label>
              <input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} className="w-full p-2 border rounded-lg" />
              {errors.due_date && <p className="text-red-500 text-xs mt-1">{errors.due_date}</p>}
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">{t('invoices.status_column')}</label>
            <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full p-2 border rounded-lg">
              <option value="draft">{t('invoices.draft')}</option>
              <option value="sent">{t('invoices.sent')}</option>
              <option value="pending">{t('invoices.pending_status')}</option>
              <option value="paid">{t('invoices.paid')}</option>
              <option value="overdue">{t('invoices.overdue')}</option>
              <option value="cancelled">{t('invoices.cancelled')}</option>
            </select>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">{t('invoices.items_detail')}</h3>
            {form.items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-4 gap-2 items-end mb-3">
                <select required value={item.product_id} onChange={e => handleItemChange(idx, 'product_id', e.target.value)} className="p-2 border rounded-lg col-span-2">
                  <option value="">{t('common.product')}</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} - {formatCurrency(p.price)}</option>)}
                </select>
                <input type="number" required value={item.quantity} onChange={e => handleItemChange(idx, 'quantity', parseInt(e.target.value))} className="p-2 border rounded-lg" placeholder={t('common.qty')} />
                <div className="flex gap-1">
                  <input type="number" required value={item.price} onChange={e => handleItemChange(idx, 'price', parseFloat(e.target.value))} className="p-2 border rounded-lg w-full" placeholder={t('common.price')} />
                  {form.items.length > 1 && <button type="button" onClick={() => removeItem(idx)} className="text-red-600"><Trash2 size={20} /></button>}
                </div>
              </div>
            ))}
            <button type="button" onClick={addItem} className="text-blue-600 flex items-center gap-1 text-sm"><Plus size={16} /> {t('invoices.add_line')}</button>
            {errors.items && <p className="text-red-500 text-xs mt-2">{errors.items}</p>}
          </div>

          <div className="text-right font-bold text-lg border-t pt-4">{t('invoices.total_amount')} {t('invoices.ttc')} : {formatCurrency(total)}</div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={loading} className="px-5 py-2 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-100">{t('common.cancel')}</button>
            <button type="submit" disabled={loading} className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg font-semibold flex items-center gap-2">
              {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> {t('common.saving')}...</> : <><CheckCircle size={18} /> {isEditing ? t('common.edit') : t('common.create')}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
