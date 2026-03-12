<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Sponsorship extends Model
{
    protected $fillable = ['sponsor_id', 'beneficiary_id', 'amount', 'contract_details', 'status', 'initiator'];

    public function sponsor()
    {
        return $this->belongsTo(User::class, 'sponsor_id');
    }

    public function club()
    {
        return $this->belongsTo(Club::class, 'beneficiary_id');
    }
}
