<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use App\Models\ProductCredential;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class OrderService
{
    /**
     * Place a regular (non-preorder) order.
     */
    public function placeOrder(User $user, Product $product, int $quantity): Order
    {
        return DB::transaction(function () use ($user, $product, $quantity) {
            $totalPrice = $product->price * $quantity;

            if (!$user->hasSufficientBalance($totalPrice)) {
                throw new \Exception('Insufficient credit balance.');
            }

            // Check stock for non-preorder products
            if (!$product->is_preorder) {
                $availableCredentials = $product->availableCredentials()
                    ->limit($quantity)
                    ->lockForUpdate()
                    ->get();

                if ($availableCredentials->count() < $quantity) {
                    throw new \Exception('Insufficient stock available.');
                }
            }

            // Create the order
            $order = Order::create([
                'order_number' => Order::generateOrderNumber(),
                'user_id' => $user->id,
                'product_id' => $product->id,
                'quantity' => $quantity,
                'unit_price' => $product->price,
                'total_price' => $totalPrice,
                'status' => $product->is_preorder ? 'pending' : 'completed',
                'claim_status' => $product->is_preorder ? 'unclaimed' : 'unclaimed',
                'is_preorder' => $product->is_preorder,
                'queue_number' => $product->is_preorder ? $this->getNextQueueNumber($product) : null,
                'preorder_status' => $product->is_preorder ? 'waiting' : null,
            ]);

            // Deduct balance
            $user->deductBalance($totalPrice);

            // For non-preorder, assign credentials immediately
            if (!$product->is_preorder && isset($availableCredentials)) {
                foreach ($availableCredentials as $credential) {
                    $credential->markAsSold($user->id);

                    $order->credentials()->create([
                        'product_credential_id' => $credential->id,
                    ]);
                }
            }

            // Decrement stock
            $product->decrement('stock', $quantity);

            return $order;
        });
    }

    /**
     * Get the next queue number for a pre-order product.
     */
    private function getNextQueueNumber(Product $product): int
    {
        $lastQueue = Order::where('product_id', $product->id)
            ->where('is_preorder', true)
            ->max('queue_number');

        return ($lastQueue ?? 0) + 1;
    }

    /**
     * Claim credentials for an order.
     */
    public function claimOrder(Order $order): array
    {
        if ($order->claim_status === 'claimed') {
            throw new \Exception('Order already claimed.');
        }

        if ($order->status !== 'completed') {
            throw new \Exception('Order is not completed yet.');
        }

        $credentials = [];

        foreach ($order->credentials as $orderCredential) {
            $credentials[] = $orderCredential->productCredential->getDecryptedCredentials();
        }

        $order->update(['claim_status' => 'claimed']);

        return $credentials;
    }
}
