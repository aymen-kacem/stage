<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $fillable = ['host_id', 'host_type', 'title', 'description', 'start_time', 'location', 'ticket_price', 'max_capacity', 'banner_image'];

    public function host()
    {
        return $this->morphTo();
    }

    public function attendees()
    {
        return $this->hasMany(EventAttendee::class);
    }

    public function users()
    {
        return $this->belongsToMany(User::class, 'event_attendees')
            ->withPivot('qr_code', 'status', 'checked_in_at')
            ->withTimestamps();
    }
}
