<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\TopupService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class TopupController extends Controller
{
    public function __construct(
        private TopupService $topupService
    ) {}

    /**
     * Initiate a top-up request.
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'amount' => 'required|numeric|min:10|max:100000',
            'payment_method' => 'required|in:promptpay,truemoney_wallet,bank_transfer',
        ]);

        if ($validator->fails()) {
            return $this->error('Validation failed.', 422, $validator->errors());
        }

        $user = Auth::user();
        $topup = $this->topupService->initiateTopup(
            $user,
            $request->amount,
            $request->payment_method
        );

        $response = [
            'transaction_id' => $topup->transaction_id,
            'amount' => (float) $topup->amount,
            'fee' => (float) $topup->fee,
            'net_amount' => (float) $topup->net_amount,
            'payment_method' => $topup->payment_method,
            'status' => $topup->status,
            'expires_at' => $topup->expires_at->toISOString(),
        ];

        // Include QR data for PromptPay
        if ($request->payment_method === 'promptpay') {
            $response['qr_data'] = $this->topupService->generatePromptPayQR($request->amount);
        }

        return $this->success($response, 'Top-up initiated.', 201);
    }

    /**
     * Get top-up history.
     */
    public function history(Request $request): JsonResponse
    {
        $topups = Auth::user()
            ->topups()
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 10));

        $topups->getCollection()->transform(function ($topup) {
            return [
                'id' => $topup->id,
                'transaction_id' => $topup->transaction_id,
                'amount' => (float) $topup->amount,
                'fee' => (float) $topup->fee,
                'net_amount' => (float) $topup->net_amount,
                'payment_method' => $topup->payment_method,
                'status' => $topup->status,
                'reference' => $topup->reference,
                'completed_at' => $topup->completed_at?->toISOString(),
                'created_at' => $topup->created_at->toISOString(),
            ];
        });

        return $this->success($topups);
    }

    /**
     * Get top-up status.
     */
    public function status(string $transactionId): JsonResponse
    {
        $topup = Auth::user()
            ->topups()
            ->where('transaction_id', $transactionId)
            ->firstOrFail();

        return $this->success([
            'transaction_id' => $topup->transaction_id,
            'status' => $topup->status,
            'amount' => (float) $topup->amount,
            'completed_at' => $topup->completed_at?->toISOString(),
        ]);
    }

    /**
     * Get payment method information.
     */
    public function paymentMethods(): JsonResponse
    {
        $methods = [
            [
                'id' => 'promptpay',
                'name' => 'PromptPay QR',
                'description' => 'Scan QR code to pay via PromptPay',
                'fee_percent' => 0,
                'min_amount' => 10,
                'max_amount' => 100000,
                'available' => !empty(config('services.promptpay.id')),
            ],
            [
                'id' => 'truemoney_wallet',
                'name' => 'TrueMoney Wallet',
                'description' => 'Pay via TrueMoney Wallet',
                'fee_percent' => 2,
                'min_amount' => 10,
                'max_amount' => 50000,
                'available' => true,
            ],
            [
                'id' => 'bank_transfer',
                'name' => 'Bank Transfer',
                'description' => 'Transfer directly to our bank account',
                'fee_percent' => 0,
                'min_amount' => 100,
                'max_amount' => 100000,
                'available' => true,
            ],
        ];

        return $this->success($methods);
    }
}
