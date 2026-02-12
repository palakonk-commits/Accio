<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\Report;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class OrderController extends Controller
{
    public function __construct(
        private OrderService $orderService
    ) {}

    /**
     * Place a new order.
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1|max:10',
        ]);

        if ($validator->fails()) {
            return $this->error('Validation failed.', 422, $validator->errors());
        }

        $user = Auth::user();
        $product = Product::findOrFail($request->product_id);

        if (!$product->is_active) {
            return $this->error('This product is currently unavailable.', 400);
        }

        try {
            $order = $this->orderService->placeOrder($user, $product, $request->quantity);

            return $this->success([
                'order_number' => $order->order_number,
                'product_name' => $product->name,
                'quantity' => $order->quantity,
                'total_price' => (float) $order->total_price,
                'status' => $order->status,
                'is_preorder' => $order->is_preorder,
                'queue_number' => $order->queue_number,
            ], 'Order placed successfully.', 201);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Get order history (non-preorder).
     */
    public function orderHistory(Request $request): JsonResponse
    {
        $orders = Order::with('product')
            ->where('user_id', Auth::id())
            ->where('is_preorder', false)
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 10));

        $orders->getCollection()->transform(function ($order) {
            return [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'product_name' => $order->product->name,
                'product_image' => $order->product->image,
                'quantity' => $order->quantity,
                'total_price' => (float) $order->total_price,
                'status' => $order->status,
                'claim_status' => $order->claim_status,
                'created_at' => $order->created_at->toISOString(),
            ];
        });

        return $this->success($orders);
    }

    /**
     * Get pre-order history.
     */
    public function preorderHistory(Request $request): JsonResponse
    {
        $orders = Order::with('product')
            ->where('user_id', Auth::id())
            ->where('is_preorder', true)
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 10));

        $orders->getCollection()->transform(function ($order) {
            return [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'product_name' => $order->product->name,
                'product_image' => $order->product->image,
                'quantity' => $order->quantity,
                'total_price' => (float) $order->total_price,
                'status' => $order->status,
                'queue_number' => $order->queue_number,
                'preorder_status' => $order->preorder_status,
                'created_at' => $order->created_at->toISOString(),
            ];
        });

        return $this->success($orders);
    }

    /**
     * View order details and claim credentials.
     */
    public function show(int $id): JsonResponse
    {
        $order = Order::with(['product', 'credentials.productCredential'])
            ->where('user_id', Auth::id())
            ->findOrFail($id);

        $data = [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'product_name' => $order->product->name,
            'product_image' => $order->product->image,
            'quantity' => $order->quantity,
            'unit_price' => (float) $order->unit_price,
            'total_price' => (float) $order->total_price,
            'status' => $order->status,
            'claim_status' => $order->claim_status,
            'is_preorder' => $order->is_preorder,
            'queue_number' => $order->queue_number,
            'preorder_status' => $order->preorder_status,
            'created_at' => $order->created_at->toISOString(),
            'credentials' => [],
        ];

        // Include credentials only if claimed or being claimed now
        if ($order->status === 'completed' && $order->claim_status !== 'unclaimed') {
            try {
                $data['credentials'] = $this->orderService->claimOrder($order);
            } catch (\Exception $e) {
                // Already claimed — show existing
                foreach ($order->credentials as $cred) {
                    $data['credentials'][] = $cred->productCredential->getDecryptedCredentials();
                }
            }
        }

        return $this->success($data);
    }

    /**
     * Claim order credentials.
     */
    public function claim(int $id): JsonResponse
    {
        $order = Order::with('credentials.productCredential')
            ->where('user_id', Auth::id())
            ->findOrFail($id);

        try {
            $credentials = $this->orderService->claimOrder($order);
            return $this->success(['credentials' => $credentials], 'Credentials claimed successfully.');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Report a problem with an order.
     */
    public function report(Request $request, int $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'issue_type' => 'required|in:gmail_issue,access_issue,credential_issue,other',
            'description' => 'nullable|string|max:1000',
        ]);

        if ($validator->fails()) {
            return $this->error('Validation failed.', 422, $validator->errors());
        }

        $order = Order::where('user_id', Auth::id())->findOrFail($id);

        $report = Report::create([
            'user_id' => Auth::id(),
            'order_id' => $order->id,
            'issue_type' => $request->issue_type,
            'description' => $request->description,
        ]);

        return $this->success([
            'id' => $report->id,
            'issue_type' => $report->issue_type,
            'status' => $report->status,
            'created_at' => $report->created_at->toISOString(),
        ], 'Report submitted successfully.', 201);
    }
}
