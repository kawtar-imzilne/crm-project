import { BellRing, CheckCircle2, AlertTriangle, Clock3, Mail } from 'lucide-react';

const TYPE_CONFIG = {
  payment_recorded: { label: 'Paiement confirmé', color: 'bg-emerald-50', icon: CheckCircle2 },
  payment_overdue: { label: 'Facture en retard', color: 'bg-rose-50', icon: AlertTriangle },
  invoice_generated: { label: 'Facture générée', color: 'bg-blue-50', icon: Mail },
  subscription_expiring_soon: { label: 'Abonnement proche', color: 'bg-amber-50', icon: Clock3 },
};

const formatDateTime = (value) => {
  if (!value) return '-';
  try {
    return new Date(value).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return value;
  }
};

export default function NotificationsTab({ notifications, unreadCount, onMarkRead, onMarkAllRead }) {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm p-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Notifications</p>
          <h3 className="text-xl font-semibold text-slate-900">Flux d’activité</h3>
        </div>
        <button onClick={onMarkAllRead} className="px-4 py-2 rounded-2xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition text-sm font-medium">Marquer tout lu</button>
      </div>

      <div className="grid gap-4">
        {notifications.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-3xl shadow-sm p-8 text-center text-slate-500">
            <BellRing className="mx-auto mb-4 w-10 h-10 text-slate-300" />
            <p className="font-semibold text-slate-900">Aucune notification</p>
            <p className="text-sm text-slate-500">Votre flux sera mis à jour automatiquement.</p>
          </div>
        ) : (
          notifications.map((item) => {
            const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.invoice_generated;
            const Icon = config.icon;

            return (
              <div key={item.id} className={`bg-white border ${item.read_at ? 'border-slate-100' : 'border-indigo-200'} rounded-3xl shadow-sm p-5 flex items-start gap-4`}>
                <div className={`${config.color} p-3 rounded-2xl`}>
                  <Icon className="w-5 h-5 text-slate-700" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900">{item.title || config.label}</p>
                    <span className="text-xs text-slate-400">{formatDateTime(item.created_at || item.date)}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{item.message || item.data?.message || 'Aucune description'}</p>
                </div>
                {!item.read_at && (
                  <button onClick={() => onMarkRead(item)} className="text-slate-500 text-sm hover:text-indigo-600">Lu</button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
