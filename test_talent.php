<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$repo = app(\App\Repositories\ProfessionalRepository::class);
$talent = $repo->getTalentPool([]);

echo "Talent count: " . count($talent) . "\n";
foreach($talent as $t) {
    echo "ID: {$t->id}, Name: {$t->name}, Bio: {$t->bio}, Skills: " . json_encode($t->skills) . "\n";
}
