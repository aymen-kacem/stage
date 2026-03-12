<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Story extends Model
{
    use HasFactory;

    protected $fillable = ['author_id', 'author_type', 'media_path', 'media_type', 'expires_at'];

    public function author()
    {
        return $this->morphTo();
    }

    public function comments()
    {
        return $this->hasMany(StoryComment::class);
    }

    public function scopeActive($query)
    {
        return $query->where('expires_at', '>', now());
    }
}
