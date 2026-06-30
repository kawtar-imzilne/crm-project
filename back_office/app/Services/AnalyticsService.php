<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Subscription;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class AnalyticsService
{
    public function revenueEvolution(array $filters = [], $userId = null): array
    {
        $query = Invoice::where('status', 'paid');

        if ($userId) {
            $query->where('created_by', $userId);
        }

        if (!empty($filters['date_from'])) {
            $query->whereDate('issued_date', '>=', $filters['date_from']);
        }
        if (!empty($filters['date_to'])) {
            $query->whereDate('issued_date', '<=', $filters['date_to']);
        }
        if (!empty($filters['client_id'])) {
            $query->where('client_id', $filters['client_id']);
        }

        $monthly = (clone $query)->select(
            DB::raw("DATE_FORMAT(issued_date, '%Y-%m') as period"),
            DB::raw('SUM(amount) as revenue')
        )->groupBy('period')->orderBy('period')->get();

        $yearly = (clone $query)->select(
            DB::raw("DATE_FORMAT(issued_date, '%Y') as period"),
            DB::raw('SUM(amount) as revenue')
        )->groupBy('period')->orderBy('period')->get();

        return [
            'monthly' => $monthly,
            'yearly' => $yearly,
        ];
    }

    public function subscriptionGrowth(array $filters = [], $userId = null): array
    {
        $query = Subscription::query();

        if ($userId) {
            $query->where('created_by', $userId);
        }

        if (!empty($filters['date_from'])) {
            $query->whereDate('start_date', '>=', $filters['date_from']);
        }
        if (!empty($filters['date_to'])) {
            $query->whereDate('start_date', '<=', $filters['date_to']);
        }
        if (!empty($filters['client_id'])) {
            $query->where('client_id', $filters['client_id']);
        }
        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $newPerMonth = (clone $query)->select(
            DB::raw("DATE_FORMAT(start_date, '%Y-%m') as period"),
            DB::raw('COUNT(*) as count')
        )->groupBy('period')->orderBy('period')->get();

        $activeVsExpired = (clone $query)->select(
            DB::raw("COALESCE(SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END), 0) as active"),
            DB::raw("COALESCE(SUM(CASE WHEN status = 'expired' THEN 1 ELSE 0 END), 0) as expired")
        )->first();

        return [
            'new_per_month' => $newPerMonth->toArray(),
            'active_vs_expired' => [
                'active' => (int) ($activeVsExpired->active ?? 0),
                'expired' => (int) ($activeVsExpired->expired ?? 0),
            ],
        ];
    }

    public function invoiceStatusDistribution(array $filters = [], $userId = null): array
    {
        $query = Invoice::query();

        if ($userId) {
            $query->where('created_by', $userId);
        }

        if (!empty($filters['date_from'])) {
            $query->whereDate('issued_date', '>=', $filters['date_from']);
        }
        if (!empty($filters['date_to'])) {
            $query->whereDate('issued_date', '<=', $filters['date_to']);
        }
        if (!empty($filters['client_id'])) {
            $query->where('client_id', $filters['client_id']);
        }
        if (!empty($filters['invoice_status'])) {
            $query->where('status', $filters['invoice_status']);
        }

        return $query->select('status', DB::raw('COUNT(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();
    }

    public function paymentMethodsDistribution(array $filters = [], $userId = null): array
    {
        $query = Payment::query();

        if ($userId) {
            $query->where('created_by', $userId);
        }

        if (!empty($filters['date_from'])) {
            $query->whereDate('payment_date', '>=', $filters['date_from']);
        }
        if (!empty($filters['date_to'])) {
            $query->whereDate('payment_date', '<=', $filters['date_to']);
        }
        if (!empty($filters['client_id'])) {
            $query->whereHas('invoice', fn($q) => $q->where('client_id', $filters['client_id']));
        }
        if (!empty($filters['payment_status'])) {
            $query->where('status', $filters['payment_status']);
        }

        return $query->select('payment_method', DB::raw('COUNT(*) as count'))
            ->whereNotNull('payment_method')
            ->groupBy('payment_method')
            ->pluck('count', 'payment_method')
            ->toArray();
    }

    public function subscriptionTypesDistribution(array $filters = [], $userId = null): array
    {
        $query = Subscription::query();

        if ($userId) {
            $query->where('created_by', $userId);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (!empty($filters['client_id'])) {
            $query->where('client_id', $filters['client_id']);
        }

        return $query->select('billing_cycle', DB::raw('COUNT(*) as count'))
            ->groupBy('billing_cycle')
            ->pluck('count', 'billing_cycle')
            ->toArray();
    }

    public function revenueByCustomer(array $filters = [], $userId = null): array
    {
        $query = Invoice::where('status', 'paid');

        if ($userId) {
            $query->where('created_by', $userId);
        }

        if (!empty($filters['date_from'])) {
            $query->whereDate('issued_date', '>=', $filters['date_from']);
        }
        if (!empty($filters['date_to'])) {
            $query->whereDate('issued_date', '<=', $filters['date_to']);
        }

        $invoices = (clone $query)->select(
            'client_id',
            DB::raw('COUNT(*) as paid_invoices'),
            DB::raw('SUM(amount) as total_revenue')
        )->groupBy('client_id')->get();

        $clientIds = $invoices->pluck('client_id');

        $subscriptionCounts = Subscription::when($userId, fn($q) => $q->where('created_by', $userId))
            ->whereIn('client_id', $clientIds)
            ->where('status', 'active')
            ->select('client_id', DB::raw('COUNT(*) as active_subscriptions'))
            ->groupBy('client_id')
            ->pluck('active_subscriptions', 'client_id');

        $outstanding = Invoice::when($userId, fn($q) => $q->where('created_by', $userId))
            ->whereIn('client_id', $clientIds)
            ->whereIn('status', ['pending', 'overdue'])
            ->select('client_id', DB::raw('SUM(amount) as outstanding_amount'))
            ->groupBy('client_id')
            ->pluck('outstanding_amount', 'client_id');

        $result = [];
        foreach ($invoices as $row) {
            $result[] = [
                'client_id' => $row->client_id,
                'paid_invoices' => (int) $row->paid_invoices,
                'total_revenue' => (float) $row->total_revenue,
                'active_subscriptions' => (int) ($subscriptionCounts[$row->client_id] ?? 0),
                'outstanding_amount' => (float) ($outstanding[$row->client_id] ?? 0),
            ];
        }

        return $result;
    }

    public function kpiSummary(array $filters = [], $userId = null): array
    {
        $subQuery = Subscription::query();
        $invQuery = Invoice::query();

        if ($userId) {
            $subQuery->where('created_by', $userId);
            $invQuery->where('created_by', $userId);
        }

        if (!empty($filters['date_from'])) {
            $subQuery->whereDate('start_date', '>=', $filters['date_from']);
            $invQuery->whereDate('issued_date', '>=', $filters['date_from']);
        }
        if (!empty($filters['date_to'])) {
            $subQuery->whereDate('start_date', '<=', $filters['date_to']);
            $invQuery->whereDate('issued_date', '<=', $filters['date_to']);
        }
        if (!empty($filters['client_id'])) {
            $subQuery->where('client_id', $filters['client_id']);
            $invQuery->where('client_id', $filters['client_id']);
        }

        $totalSubscriptions = (clone $subQuery)->count();
        $activeSubscriptions = (clone $subQuery)->where('status', 'active')->count();
        $pendingSubscriptions = (clone $subQuery)->where('status', 'pending')->count();
        $expiredSubscriptions = (clone $subQuery)->where('status', 'expired')->count();
        $suspendedSubscriptions = (clone $subQuery)->where('status', 'suspended')->count();

        $totalRevenue = (clone $invQuery)->where('status', 'paid')->sum('amount');
        $pendingRevenue = (clone $invQuery)->whereIn('status', ['pending', 'overdue'])->sum('amount');

        $monthlySubs = (clone $subQuery)->where('billing_cycle', 'monthly')->where('status', 'active')->get();
        $annualSubs = (clone $subQuery)->where('billing_cycle', 'yearly')->where('status', 'active')->get();

        $mrr = 0;
        foreach ($monthlySubs as $sub) {
            $mrr += (float) ($sub->total_amount ?: 0);
        }
        foreach ($annualSubs as $sub) {
            $mrr += (float) ($sub->total_amount ?: 0) / 12;
        }

        $arr = $mrr * 12;

        $overdueCount = (clone $invQuery)->where('status', 'overdue')->count();

        $paidCount = (clone $invQuery)->where('status', 'paid')->count();

        return [
            'total_subscriptions' => $totalSubscriptions,
            'active_subscriptions' => $activeSubscriptions,
            'pending_subscriptions' => $pendingSubscriptions,
            'expired_subscriptions' => $expiredSubscriptions,
            'suspended_subscriptions' => $suspendedSubscriptions,
            'total_revenue' => $totalRevenue,
            'pending_revenue' => $pendingRevenue,
            'mrr' => round($mrr, 2),
            'arr' => round($arr, 2),
            'overdue_count' => $overdueCount,
            'paid_invoices_count' => $paidCount,
        ];
    }
}
