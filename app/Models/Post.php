<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    use HasFactory;

    protected $fillable = ['author_id', 'author_type', 'content', 'media_path', 'media_type'];

    public function author()
    {
        return $this->morphTo();
    }

    public function likes()
    {
        return $this->hasMany(PostLike::class);
    }

    public function comments()
    {
        return $this->hasMany(PostComment::class);
    }

    public function likedByCurrentUser()
    {
        return $this->likes()->where('user_id', auth()->id())->exists();
    }
}
