<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudyRoom extends Model
{
    use HasFactory;

    protected $fillable = ['title', 'description', 'host_id', 'host_type', 'type', 'is_private', 'room_id'];

    public function host()
    {
        return $this->morphTo();
    }
}
