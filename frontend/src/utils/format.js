const CURRENCY_MAP = {
  MAD: { symbol: 'DH', locale: 'fr-FR' },
  EUR: { symbol: '€', locale: 'de-DE' },
  USD: { symbol: '$', locale: 'en-US' },
};

export function formatCurrency(amount, currency = 'MAD') {
  const cfg = CURRENCY_MAP[currency] || CURRENCY_MAP.MAD;
  const formatted = Number(amount || 0).toLocaleString(cfg.locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${formatted} ${cfg.symbol}`;
}

export function formatDate(dateStr, format = 'DD/MM/YYYY') {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  switch (format) {
    case 'MM/DD/YYYY': return `${mm}/${dd}/${yyyy}`;
    case 'YYYY-MM-DD': return `${yyyy}-${mm}-${dd}`;
    default: return `${dd}/${mm}/${yyyy}`;
  }
}

export function formatTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(dateStr, dateFormat = 'DD/MM/YYYY') {
  if (!dateStr) return '—';
  return `${formatDate(dateStr, dateFormat)} ${formatTime(dateStr)}`;
}

export function formatNumber(num, decimals = 2) {
  if (num == null) return '0';
  return Number(num).toLocaleString('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function getStatusLabel(status, t) {
  const map = {
    new: t('status.new'),
    open: t('status.open'),
    pending: t('status.pending'),
    resolved: t('status.resolved'),
    closed: t('status.closed'),
    won: t('status.won'),
    lost: t('status.lost'),
    active: t('status.active'),
    inactive: t('status.inactive'),
    cancelled: t('status.cancelled'),
    paid: t('status.paid'),
    unpaid: t('status.unpaid'),
    overdue: t('status.overdue'),
    draft: t('status.draft'),
    sent: t('status.sent'),
    completed: t('status.completed'),
  };
  return map[status] || status;
}

export function getPriorityLabel(priority, t) {
  const map = {
    low: t('priority.low'),
    medium: t('priority.medium'),
    high: t('priority.high'),
    urgent: t('priority.urgent'),
  };
  return map[priority] || priority;
}
