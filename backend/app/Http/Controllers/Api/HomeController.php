<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class HomeController extends Controller
{
    /**
     * Get homepage data: announcements, stats, recent purchases.
     */
    public function index(): JsonResponse
    {
        // Active announcements
        $announcements = Announcement::active()
            ->orderBy('sort_order')
            ->orderBy('published_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($a) {
                return [
                    'id' => $a->id,
                    'title' => $a->title,
                    'content' => $a->content,
                    'type' => $a->type,
                    'published_at' => $a->published_at?->toISOString(),
                ];
            });

        // Statistics
        $stats = [
            'total_users' => User::count(),
            'total_products' => Product::where('is_active', true)->count(),
            'total_stock' => Product::where('is_active', true)->sum('stock'),
            'total_sales' => Order::where('status', 'completed')->count(),
        ];

        // Recent purchases (no personal data)
        $recentPurchases = Order::with('product')
            ->where('status', 'completed')
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get()
            ->map(function ($order) {
                return [
                    'product_name' => $order->product->name,
                    'product_image' => $order->product->image,
                    'quantity' => $order->quantity,
                    'date' => $order->created_at->toISOString(),
                ];
            });

        return $this->success([
            'announcements' => $announcements,
            'stats' => $stats,
            'recent_purchases' => $recentPurchases,
        ]);
    }
}
