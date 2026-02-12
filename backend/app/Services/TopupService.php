<?php

namespace App\Services;

use App\Models\Topup;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class TopupService
{
    /**
     * Initiate a top-up request (PromptPay QR, etc.).
     */
    public function initiateTopup(User $user, float $amount, string $paymentMethod): Topup
    {
        $fee = $this->calculateFee($amount, $paymentMethod);
        $netAmount = $amount - $fee;

        return Topup::create([
            'transaction_id' => Topup::generateTransactionId(),
            'user_id' => $user->id,
            'amount' => $amount,
            'fee' => $fee,
            'net_amount' => $netAmount,
            'payment_method' => $paymentMethod,
            'status' => 'pending',
            'expires_at' => now()->addMinutes(15),
        ]);
    }

    /**
     * Confirm and complete a top-up (e.g. webhook callback or admin action).
     */
    public function confirmTopup(Topup $topup, ?string $reference = null): Topup
    {
        return DB::transaction(function () use ($topup, $reference) {
            if ($topup->status !== 'pending') {
                throw new \Exception('Top-up is not in pending status.');
            }

            if ($topup->expires_at && $topup->expires_at->isPast()) {
                $topup->update(['status' => 'expired']);
                throw new \Exception('Top-up has expired.');
            }

            if ($reference) {
                $topup->update(['reference' => $reference]);
            }

            $topup->markCompleted();

            return $topup->fresh();
        });
    }

    /**
     * Calculate fee based on payment method.
     */
    private function calculateFee(float $amount, string $paymentMethod): float
    {
        return match ($paymentMethod) {
            'promptpay' => 0,
            'truemoney_wallet' => round($amount * 0.02, 2), // 2% fee
            'bank_transfer' => 0,
            default => 0,
        };
    }

    /**
     * Generate PromptPay QR code data.
     */
    public function generatePromptPayQR(float $amount): array
    {
        $promptPayId = config('services.promptpay.id');

        return [
            'promptpay_id' => $promptPayId,
            'amount' => $amount,
            'qr_available' => !empty($promptPayId),
        ];
    }
}
