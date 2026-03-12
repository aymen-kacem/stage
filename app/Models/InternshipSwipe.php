<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InternshipSwipe extends Model
{
    use HasFactory;

    protected $fillable = ['student_id', 'offer_id', 'direction', 'status'];

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function offer()
    {
        return $this->belongsTo(Offer::class);
    }
}
