<?php

namespace Database\Seeders;

use App\Models\Announcement;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Crypt;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create admin user
        User::create([
            'username' => 'admin',
            'email' => 'admin@accio.store',
            'password' => 'password123',
            'role' => 'admin',
            'credit_balance' => 0,
        ]);

        // Create test user
        User::create([
            'username' => 'testuser',
            'email' => 'user@accio.store',
            'password' => 'password123',
            'role' => 'user',
            'credit_balance' => 500.00,
        ]);

        // Categories
        $streaming = Category::create([
            'name' => 'Streaming Apps',
            'slug' => 'streaming',
            'icon' => '🎬',
            'sort_order' => 1,
        ]);

        $discord = Category::create([
            'name' => 'Discord',
            'slug' => 'discord',
            'icon' => '💬',
            'sort_order' => 2,
        ]);

        $tiktok = Category::create([
            'name' => 'TikTok',
            'slug' => 'tiktok',
            'icon' => '🎵',
            'sort_order' => 3,
        ]);

        $facebook = Category::create([
            'name' => 'Facebook',
            'slug' => 'facebook',
            'icon' => '📘',
            'sort_order' => 4,
        ]);

        // Products
        $products = [
            [
                'category_id' => $streaming->id,
                'name' => 'Netflix Premium 30 Days',
                'slug' => 'netflix-premium-30-days',
                'description' => 'Netflix Premium account for 30 days. Full HD & 4K streaming.',
                'detailed_description' => 'Enjoy Netflix Premium with full access to all content including 4K Ultra HD streaming, downloads on up to 6 devices, and simultaneous viewing on 4 screens. Valid for 30 days from activation.',
                'image' => '/images/products/netflix.png',
                'price' => 59.00,
                'stock' => 25,
            ],
            [
                'category_id' => $streaming->id,
                'name' => 'YouTube Premium 30 Days',
                'slug' => 'youtube-premium-30-days',
                'description' => 'YouTube Premium — ad-free videos, YouTube Music, and background play.',
                'detailed_description' => 'YouTube Premium subscription for 30 days. Enjoy ad-free videos, background playback, offline downloads, and full access to YouTube Music. Account credentials will be provided after purchase.',
                'image' => '/images/products/youtube.png',
                'price' => 39.00,
                'stock' => 30,
            ],
            [
                'category_id' => $streaming->id,
                'name' => 'Spotify Premium 30 Days',
                'slug' => 'spotify-premium-30-days',
                'description' => 'Spotify Premium with unlimited skips and offline downloads.',
                'detailed_description' => 'Full Spotify Premium experience for 30 days. Ad-free listening, unlimited skips, offline downloads, and high-quality audio streaming.',
                'image' => '/images/products/spotify.png',
                'price' => 35.00,
                'stock' => 40,
            ],
            [
                'category_id' => $discord->id,
                'name' => 'Discord Nitro 1 Month',
                'slug' => 'discord-nitro-1-month',
                'description' => 'Discord Nitro with HD streaming, custom emoji, and 100MB uploads.',
                'detailed_description' => 'Discord Nitro subscription code for 1 month. Includes HD video streaming, animated avatars, custom emojis everywhere, 100MB file uploads, and 2 server boosts.',
                'image' => '/images/products/discord-nitro.png',
                'price' => 99.00,
                'stock' => 15,
            ],
            [
                'category_id' => $tiktok->id,
                'name' => 'TikTok Coins 500',
                'slug' => 'tiktok-coins-500',
                'description' => '500 TikTok Coins for gifting and supporting creators.',
                'detailed_description' => '500 TikTok Coins delivered to your account. Use coins to send gifts to your favorite creators during live streams and videos.',
                'image' => '/images/products/tiktok-coins.png',
                'price' => 149.00,
                'stock' => 20,
                'is_preorder' => true,
            ],
            [
                'category_id' => $facebook->id,
                'name' => 'Facebook Stars 1000',
                'slug' => 'facebook-stars-1000',
                'description' => '1000 Facebook Stars for supporting content creators.',
                'detailed_description' => '1000 Facebook Stars added to your account. Support your favorite creators with stars during live videos and Reels.',
                'image' => '/images/products/facebook-stars.png',
                'price' => 199.00,
                'stock' => 10,
                'is_preorder' => true,
            ],
        ];

        foreach ($products as $productData) {
            Product::create($productData);
        }

        // Announcements
        Announcement::create([
            'title' => '🎉 Welcome to Accio!',
            'content' => 'Your trusted digital product marketplace. Browse our catalog and enjoy instant delivery on all products.',
            'type' => 'info',
            'is_active' => true,
            'sort_order' => 1,
            'published_at' => now(),
        ]);

        Announcement::create([
            'title' => '⚡ New Products Available',
            'content' => 'We have just added Discord Nitro and TikTok Coins to our store. Check them out in the Products page!',
            'type' => 'success',
            'is_active' => true,
            'sort_order' => 2,
            'published_at' => now(),
        ]);
    }
}
