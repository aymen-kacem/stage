<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BadgeAssignment extends Model
{
    use HasFactory;

    protected $fillable = ['badge_id', 'recipient_id', 'recipient_type'];

    public function badge()
    {
        return $this->belongsTo(Badge::class);
    }

    public function recipient()
    {
        return $this->morphTo();
    }
}
