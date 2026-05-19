<?php

namespace App\Services;

use App\Models\Subscription;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Client;
use App\Models\Lead;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Service pour gérer et mettre à jour les statistiques du dashboard
 * Recalcule les KPIs et métriques importantes
 */
class DashboardStatsService
{
    /**
     * Récupérer les statistiques globales du CRM
     */
    public function getGlobalStats()
    {
        return [
            'subscriptions' => $this->getSubscriptionStats(),
            'invoicing' => $this->getInvoicingStats(),
            'sales' => $this->getSalesStats(),
            'clients' => $this->getClientStats(),
        ];
    }

    /**
     * Statistiques sur les abonnements
     */
    public function getSubscriptionStats()
    {
        return [
            'total' => Subscription::count(),
            'active' => Subscription::where('status', 'active')->count(),
            'expired' => Subscription::where('status', 'expired')->count(),
            'cancelled' => Subscription::where('status', 'cancelled')->count(),
            'pending_renewal' => Subscription::dueForRenewal()->count(),
            'monthly_recurring' => Subscription::where('type', 'monthly')->count(),
            'yearly_recurring' => Subscription::where('type', 'yearly')->count(),
            'mrr' => $this->calculateMRR(), // Monthly Recurring Revenue
            'arr' => $this->calculateARR(), // Annual Recurring Revenue
        ];
    }

    /**
     * Statistiques sur la facturation
     */
    public function getInvoicingStats()
    {
        $thisMonth = Carbon::now()->startOfMonth();
        
        return [
            'invoices_issued' => Invoice::whereDate('issued_date', '>=', $thisMonth)->count(),
            'invoices_paid' => Invoice::where('status', 'paid')
                ->whereDate('issued_date', '>=', $thisMonth)
                ->count(),
            'revenue_this_month' => Invoice::where('status', 'paid')
                ->whereDate('issued_date', '>=', $thisMonth)
                ->sum('total_amount'),
            'outstanding' => Invoice::where('status', 'pending')
                ->sum('total_amount'),
            'overdue' => Invoice::where('status', 'pending')
                ->where('due_date', '<', now())
                ->count(),
        ];
    }

    /**
     * Statistiques commerciales
     */
    public function getSalesStats()
    {
        $thisYear = Carbon::now()->startOfYear();
        
        return [
            'new_clients_this_year' => Client::whereDate('created_at', '>=', $thisYear)->count(),
            'new_subscriptions_this_year' => Subscription::whereDate('created_at', '>=', $thisYear)->count(),
            'new_leads_this_year' => Lead::whereDate('created_at', '>=', $thisYear)->count(),
            'conversion_rate' => $this->calculateConversionRate(),
        ];
    }

    /**
     * Statistiques clients
     */
    public function getClientStats()
    {
        return [
            'total_clients' => Client::count(),
            'active_clients' => Client::whereHas('subscriptions', function ($q) {
                $q->where('status', 'active');
            })->distinct()->count(),
            'churned_clients' => Client::whereHas('subscriptions', function ($q) {
                $q->where('status', 'cancelled');
            })->distinct()->count(),
        ];
    }

    /**
     * Calculer le MRR (Monthly Recurring Revenue)
     * Somme de tous les revenus d'abonnements mensuels actifs
     */
    public function calculateMRR()
    {
        return Subscription::where('status', 'active')
            ->where(function ($q) {
                $q->where('type', 'monthly')
                  ->orWhere('billing_cycle', 'monthly');
            })
            ->with('items')
            ->get()
            ->sum(function ($subscription) {
                return $subscription->items->sum('total_price');
            });
    }

    /**
     * Calculer l'ARR (Annual Recurring Revenue)
     * MRR * 12 + revenus d'abonnements annuels
     */
    public function calculateARR()
    {
        $yearlyRevenue = Subscription::where('status', 'active')
            ->where(function ($q) {
                $q->where('type', 'yearly')
                  ->orWhere('billing_cycle', 'yearly');
            })
            ->with('items')
            ->get()
            ->sum(function ($subscription) {
                return $subscription->items->sum('total_price');
            });

        $mrr = $this->calculateMRR();
        
        return ($mrr * 12) + $yearlyRevenue;
    }

    /**
     * Calculer le taux de conversion (leads → clients → abonnements)
     */
    public function calculateConversionRate()
    {
        $totalLeads = Lead::count();
        if ($totalLeads === 0) return 0;

        $clients = Client::count();
        $subscriptions = Subscription::count();

        return [
            'lead_to_client' => round(($clients / $totalLeads) * 100, 2),
            'client_to_subscription' => round(($subscriptions / $clients) * 100, 2) ?? 0,
        ];
    }

    /**
     * Mettre à jour les statistiques en cache (Redis)
     * À appeler périodiquement ou après des opérations critiques
     */
    public function cacheStats()
    {
        $stats = $this->getGlobalStats();
        
        cache()->put('dashboard_stats', $stats, Carbon::now()->addHour());
        
        return $stats;
    }

    /**
     * Mettre à jour les statistiques après création/modification d'abonnement
     */
    public function updateStatsAfterSubscription(Subscription $subscription)
    {
        // Invalider le cache
        cache()->forget('dashboard_stats');
        
        // Re-générer les statistiques
        return $this->cacheStats();
    }

    /**
     * Mettre à jour les statistiques après génération de facture
     */
    public function updateStatsAfterInvoice(Invoice $invoice)
    {
        // Invalider le cache
        cache()->forget('dashboard_stats');
        
        // Re-générer les statistiques
        return $this->cacheStats();
    }

    /**
     * Obtenir les statistiques d'un abonnement individuel
     */
    public function getSubscriptionStats($subscriptionId)
    {
        $subscription = Subscription::with('items', 'invoices')
            ->findOrFail($subscriptionId);

        $invoices = $subscription->invoices;
        $totalInvoiced = $invoices->sum('total_amount');
        $totalPaid = $invoices->flatMap(function ($inv) {
            return $inv->payments;
        })->sum('amount');

        return [
            'subscription' => $subscription,
            'total_amount' => $subscription->items->sum('total_price'),
            'items_count' => $subscription->items->count(),
            'invoices_count' => $invoices->count(),
            'total_invoiced' => $totalInvoiced,
            'total_paid' => $totalPaid,
            'outstanding' => $totalInvoiced - $totalPaid,
            'days_active' => $subscription->created_at?->diffInDays(now()),
            'days_remaining' => $subscription->remaining_days,
            'is_active' => $subscription->status === 'active' && now() <= $subscription->end_date,
        ];
    }
}
