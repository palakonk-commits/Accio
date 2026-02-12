<?php

namespace App\Services;

use Illuminate\Support\Facades\Crypt;

class EncryptionService
{
    /**
     * Encrypt an array of data (e.g., account credentials).
     */
    public function encrypt(array $data): string
    {
        return Crypt::encryptString(json_encode($data));
    }

    /**
     * Decrypt to get the original array.
     */
    public function decrypt(string $encryptedData): array
    {
        $decrypted = Crypt::decryptString($encryptedData);
        return json_decode($decrypted, true) ?? [];
    }
}
