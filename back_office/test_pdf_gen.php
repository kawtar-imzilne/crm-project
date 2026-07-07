<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

try {
    $q = App\Models\Quote::with(['client','items.product'])->first();
    if (!$q) { echo "No quotes found\n"; exit; }
    echo "Quote: " . $q->id . " | Client: " . ($q->client->name ?? 'N/A') . " | Items: " . $q->items->count() . "\n";
    echo "Background exists: " . (file_exists(public_path('quote-bg.png')) ? 'YES' : 'NO') . "\n";

    $svc = new App\Services\QuotePdfService();
    $resp = $svc->generatePdf($q);
    echo "Status: " . $resp->status() . "\n";
    echo "Size: " . strlen($resp->content()) . " bytes\n";
    echo "SUCCESS\n";
} catch (Throwable $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
    echo "File: " . $e->getFile() . ":" . $e->getLine() . "\n";
}
