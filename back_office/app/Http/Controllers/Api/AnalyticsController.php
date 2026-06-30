<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\SubscriptionReminderMail;
use App\Models\Subscription;
use App\Services\AnalyticsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class AnalyticsController extends Controller
{
    public function __construct(protected AnalyticsService $analytics)
    {}

    public function revenueEvolution(Request $request)
    {
        $user = auth()->user();
        return response()->json(
            $this->analytics->revenueEvolution(
                $request->only(['date_from', 'date_to', 'client_id']),
                $user->role !== 'admin' ? $user->id : null
            )
        );
    }

    public function subscriptionGrowth(Request $request)
    {
        $user = auth()->user();
        return response()->json(
            $this->analytics->subscriptionGrowth(
                $request->only(['date_from', 'date_to', 'client_id', 'status']),
                $user->role !== 'admin' ? $user->id : null
            )
        );
    }

    public function invoiceStatusDistribution(Request $request)
    {
        $user = auth()->user();
        return response()->json(
            $this->analytics->invoiceStatusDistribution(
                $request->only(['date_from', 'date_to', 'client_id', 'invoice_status']),
                $user->role !== 'admin' ? $user->id : null
            )
        );
    }

    public function paymentMethodsDistribution(Request $request)
    {
        $user = auth()->user();
        return response()->json(
            $this->analytics->paymentMethodsDistribution(
                $request->only(['date_from', 'date_to', 'client_id', 'payment_status']),
                $user->role !== 'admin' ? $user->id : null
            )
        );
    }

    public function subscriptionTypesDistribution(Request $request)
    {
        $user = auth()->user();
        return response()->json(
            $this->analytics->subscriptionTypesDistribution(
                $request->only(['status', 'client_id']),
                $user->role !== 'admin' ? $user->id : null
            )
        );
    }

    public function revenueByCustomer(Request $request)
    {
        $user = auth()->user();
        return response()->json(
            $this->analytics->revenueByCustomer(
                $request->only(['date_from', 'date_to']),
                $user->role !== 'admin' ? $user->id : null
            )
        );
    }

    public function kpiSummary(Request $request)
    {
        $user = auth()->user();
        return response()->json(
            $this->analytics->kpiSummary(
                $request->only(['date_from', 'date_to', 'client_id']),
                $user->role !== 'admin' ? $user->id : null
            )
        );
    }

    public function sendReminder(Request $request)
    {
        $request->validate(['subscription_id' => 'required|exists:subscriptions,id']);

        $user = auth()->user();
        $subscription = Subscription::when($user->role !== 'admin', fn($q) => $q->where('created_by', $user->id))
            ->with('client')->findOrFail($request->subscription_id);
        $client = $subscription->client;

        if (!$client || !$client->contact_email) {
            return response()->json(['message' => 'Ce client n\'a pas d\'adresse email renseignée.'], 422);
        }

        try {
            Mail::to($client->contact_email)->send(new SubscriptionReminderMail($subscription));

            return response()->json(['message' => 'Rappel envoyé avec succès à ' . $client->contact_email]);
        } catch (\Exception $e) {
            report($e);
            return response()->json(['message' => 'Erreur lors de l\'envoi du rappel.'], 500);
        }
    }
}
