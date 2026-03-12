<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class JobApplication extends Model
{
    protected $fillable = [
        'user_id',
        'offer_id',
        'club_role_opening_id',
        'cv_path',
        'motivation_letter',
        'status',
        'feedback_message',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function offer()
    {
        return $this->belongsTo(Offer::class);
    }

    public function roleOpening()
    {
        return $this->belongsTo(ClubRoleOpening::class, 'club_role_opening_id');
    }
}
