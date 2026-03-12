<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "Database users count breakdown:\n";
$types = \App\Models\User::groupBy('user_type')->select('user_type', \Illuminate\Support\Facades\DB::raw('count(*) as count'))->get();
foreach($types as $t) {
    echo "Type: '{$t->user_type}', Count: {$t->count}\n";
}

echo "\nAll Student Users:\n";
$students = \App\Models\User::where('user_type', 'student')->get();
foreach($students as $s) {
    echo "ID: {$s->id}, Name: '{$s->name}', Email: '{$s->email}', UserType: '{$s->user_type}', Skills: " . json_encode($s->skills) . "\n";
}
