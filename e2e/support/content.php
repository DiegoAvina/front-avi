<?php

/**
 * Ayudante de las pruebas E2E: modifica contenido en la base E2E usando los
 * modelos de Laravel, igual que el panel. Los observers registran la
 * auditoría y envían el webhook de revalidación a Next.js (cola síncrona).
 *
 * Uso: php content.php <backendDir> create|update|unpublish <slug> [tagline]
 */

[, $backendDir, $action, $slug] = $argv;
$tagline = $argv[4] ?? null;

require $backendDir.'/vendor/autoload.php';
$app = require $backendDir.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Product;

switch ($action) {
    case 'create':
        Product::query()->create([
            'name' => 'Producto E2E '.$slug,
            'slug' => $slug,
            'tagline' => $tagline ?? 'Frase inicial E2E.',
            'description' => 'Producto creado por las pruebas E2E.',
            'status' => 'in_development',
            'features' => ['Prueba'],
            'problems' => ['Problema de prueba.'],
            'modules' => [['title' => 'Módulo', 'description' => 'Descripción.']],
            'is_published' => true,
            'sort_order' => 999,
        ]);
        break;

    case 'update':
        Product::query()->where('slug', $slug)->firstOrFail()->update(['tagline' => $tagline]);
        break;

    case 'unpublish':
        Product::query()->where('slug', $slug)->firstOrFail()->update(['is_published' => false]);
        break;

    default:
        fwrite(STDERR, "Acción desconocida: {$action}\n");
        exit(1);
}

echo "ok\n";
