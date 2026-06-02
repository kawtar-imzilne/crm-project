const monthlyLabels = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

const calculateMonthly = (items, dateKey, valueKey) => {
  const values = Array(12).fill(0);
  items.forEach((item) => {
    const date = item[dateKey] ? new Date(item[dateKey]) : null;
    if (!date || Number.isNaN(date.getTime())) return;
    const index = date.getMonth();
    const value = Number(item[valueKey] || 0);
    values[index] += value;
  });
  return values;
};

const buildBars = (values) => {
  const max = Math.max(...values, 1);
  return values.map((value, index) => ({ label: monthlyLabels[index], height: (value / max) * 100, value }));
};

const buildAreaPoints = (values) => {
  const max = Math.max(...values, 1);
  return values.map((value, index) => ({ x: index * 10, y: 100 - (value / max) * 90 }));
};

export default function AnalyticsTab({ invoices, subscriptions, payments }) {
  const revenueByMonth = buildBars(calculateMonthly(invoices, 'issued_date', 'total_amount'));
  const growthByMonth = buildBars(calculateMonthly(subscriptions, 'start_date', 'product.price'));
  const paymentStatus = [
    { label: 'Complétés', value: payments.filter((p) => p.status === 'completed').length, color: 'bg-emerald-500' },
    { label: 'En attente', value: payments.filter((p) => p.status !== 'completed').length, color: 'bg-amber-500' },
  ];
  const overdueCount = invoices.filter((invoice) => invoice.status === 'overdue').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-3xl shadow-sm p-6 dark:bg-slate-800/40 dark:border-slate-700/50">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-slate-400">Revenu mensuel</p>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Évolution</h3>
            </div>
          </div>
          <div className="w-full h-56 relative">
            <svg viewBox="0 0 120 100" className="w-full h-full">
              <path d={
                buildAreaPoints(revenueByMonth.map((item) => item.value)).reduce((path, point, idx) => {
                  if (idx === 0) return `M ${point.x} ${point.y}`;
                  return `${path} L ${point.x} ${point.y}`;
                }, '')
              } fill="rgba(59,130,246,0.18)" stroke="rgba(59,130,246,0.9)" strokeWidth="2" />
            </svg>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3 text-sm text-gray-500 dark:text-slate-400">
            {revenueByMonth.slice(0, 3).map((point) => (
              <div key={point.label} className="rounded-2xl bg-slate-50 dark:bg-slate-700/40 p-3">
                <div className="text-gray-700 dark:text-slate-300 font-semibold">{point.label}</div>
                <div>{point.value.toFixed(0)} DH</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-3xl shadow-sm p-6 dark:bg-slate-800/40 dark:border-slate-700/50">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-slate-400">Croissance des abonnements</p>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Nouveaux abonnements</h3>
            </div>
          </div>
          <div className="space-y-4">
            {growthByMonth.slice(0, 6).map((bar) => (
              <div key={bar.label} className="flex items-center gap-3 text-sm text-gray-700 dark:text-slate-300">
                <div className="w-10 text-right text-gray-500 dark:text-slate-400">{bar.label}</div>
                <div className="h-3 flex-1 rounded-full bg-slate-100 dark:bg-slate-700/50 overflow-hidden">
                  <div className="h-full rounded-full bg-indigo-500" style={{ width: `${Math.max(bar.height, 8)}%` }} />
                </div>
                <div className="w-16 text-right font-semibold dark:text-slate-200">{Math.round(bar.value)} DH</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="bg-white border border-gray-200 rounded-3xl shadow-sm p-6 dark:bg-slate-800/40 dark:border-slate-700/50">
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-4">Répartition des paiements</p>
          <div className="space-y-4">
            {paymentStatus.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className={`${item.color} w-3 h-3 rounded-full`} />
                  <span className="text-sm text-gray-700 dark:text-slate-300">{item.label}</span>
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-3xl shadow-sm p-6 dark:bg-slate-800/40 dark:border-slate-700/50">
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-4">Factures en retard</p>
          <div className="rounded-3xl bg-rose-50 dark:bg-rose-500/10 p-6 text-rose-700 dark:text-rose-400 font-semibold text-xl">{overdueCount}</div>
          <p className="mt-4 text-sm text-gray-500 dark:text-slate-400">Factures nécessitant une relance rapide.</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-3xl shadow-sm p-6 dark:bg-slate-800/40 dark:border-slate-700/50">
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-4">Revenu global</p>
          <div className="rounded-3xl bg-slate-900 dark:bg-slate-700 p-6 text-white text-xl font-semibold">{revenueByMonth.reduce((sum, item) => sum + item.value, 0).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} DH</div>
          <p className="mt-4 text-sm text-gray-500 dark:text-slate-400">Basé sur les factures émises ce mois-ci.</p>
        </div>
      </div>
    </div>
  );
}
