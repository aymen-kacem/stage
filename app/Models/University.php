<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class University extends Model
{
    protected $fillable = ['name', 'location'];

    public function clubs()
    {
        return $this->hasMany(Club::class);
    }
}
