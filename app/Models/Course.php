<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Course extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'description',
        'subject',
        'education_level',
        'file_path',
        'file_type',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
