<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AnalyticsService;
use Illuminate\Http\Request;

class AnalyticsController extends Controller
{
    public function __construct(protected AnalyticsService $analytics)
    {}

    public function revenueEvolution(Request $request)
    {
        return response()->json(
            $this->analytics->revenueEvolution($request->only(['date_from', 'date_to', 'client_id']))
        );
    }

    public function subscriptionGrowth(Request $request)
    {
        return response()->json(
            $this->analytics->subscriptionGrowth($request->only(['date_from', 'date_to', 'client_id', 'status']))
        );
    }

    public function invoiceStatusDistribution(Request $request)
    {
        return response()->json(
            $this->analytics->invoiceStatusDistribution($request->only(['date_from', 'date_to', 'client_id', 'invoice_status']))
        );
    }

    public function paymentMethodsDistribution(Request $request)
    {
        return response()->json(
            $this->analytics->paymentMethodsDistribution($request->only(['date_from', 'date_to', 'client_id', 'payment_status']))
        );
    }

    public function subscriptionTypesDistribution(Request $request)
    {
        return response()->json(
            $this->analytics->subscriptionTypesDistribution($request->only(['status', 'client_id']))
        );
    }

    public function revenueByCustomer(Request $request)
    {
        return response()->json(
            $this->analytics->revenueByCustomer($request->only(['date_from', 'date_to']))
        );
    }

    public function kpiSummary(Request $request)
    {
        return response()->json(
            $this->analytics->kpiSummary($request->only(['date_from', 'date_to', 'client_id']))
        );
    }
}
