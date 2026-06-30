<?php

namespace Tests\Unit;

use App\Services\BillingService;
use App\Services\SubscriptionStatusService;
use Tests\TestCase;

class BillingServiceTest extends TestCase
{
    private BillingService $billingService;
    private SubscriptionStatusService $statusService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->billingService = $this->app->make(BillingService::class);
        $this->statusService = $this->app->make(SubscriptionStatusService::class);
    }

    public function test_calculates_monthly_dates(): void
    {
        $dates = $this->billingService->calculateDates('2026-01-15', 'monthly');

        $this->assertEquals('2026-02-15', $dates['end_date']);
        $this->assertEquals('2026-02-15', $dates['renewal_date']);
    }

    public function test_calculates_yearly_dates(): void
    {
        $dates = $this->billingService->calculateDates('2026-01-15', 'yearly');

        $this->assertEquals('2027-01-15', $dates['end_date']);
        $this->assertEquals('2027-01-15', $dates['renewal_date']);
    }

    public function test_status_can_transition_from_pending_to_active(): void
    {
        $this->assertTrue($this->statusService->canTransition('pending', 'active'));
    }

    public function test_status_can_transition_from_pending_to_cancelled(): void
    {
        $this->assertTrue($this->statusService->canTransition('pending', 'cancelled'));
    }

    public function test_status_cannot_transition_from_cancelled_to_active(): void
    {
        $this->assertFalse($this->statusService->canTransition('cancelled', 'active'));
    }

    public function test_status_cannot_transition_from_active_to_pending(): void
    {
        $this->assertFalse($this->statusService->canTransition('active', 'pending'));
    }

    public function test_status_can_transition_from_suspended_to_active(): void
    {
        $this->assertTrue($this->statusService->canTransition('suspended', 'active'));
    }

    public function test_status_can_transition_from_active_to_suspended(): void
    {
        $this->assertTrue($this->statusService->canTransition('active', 'suspended'));
    }

    public function test_status_can_transition_from_expired_to_active(): void
    {
        $this->assertTrue($this->statusService->canTransition('expired', 'active'));
    }

    public function test_status_cannot_transition_from_cancelled_to_suspended(): void
    {
        $this->assertFalse($this->statusService->canTransition('cancelled', 'suspended'));
    }

    public function test_calculateDates_with_yearly_cycle_returns_correct_dates(): void
    {
        $dates = $this->billingService->calculateDates('2026-06-01', 'yearly');

        $this->assertEquals('2027-06-01', $dates['end_date']);
        $this->assertEquals('2027-06-01', $dates['renewal_date']);
    }

    public function test_calculateDates_with_monthly_cycle_returns_correct_dates(): void
    {
        $dates = $this->billingService->calculateDates('2026-01-15', 'monthly');

        $this->assertEquals('2026-02-15', $dates['end_date']);
        $this->assertEquals('2026-02-15', $dates['renewal_date']);
    }
}
