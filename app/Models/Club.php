<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Club extends Model
{
    protected $fillable = ['name', 'logo', 'university_id', 'bank_details', 'description', 'category', 'xp'];

    public function university()
    {
        return $this->belongsTo(University::class);
    }

    public function members()
    {
        return $this->belongsToMany(User::class, 'club_members')
            ->withPivot('role', 'status')
            ->withTimestamps();
    }

    public function memberships()
    {
        return $this->hasMany(ClubMember::class);
    }

    public function events()
    {
        return $this->morphMany(Event::class, 'host');
    }

    public function sponsorships()
    {
        return $this->hasMany(Sponsorship::class, 'beneficiary_id');
    }

    public function roleOpenings()
    {
        return $this->hasMany(ClubRoleOpening::class);
    }

    public function badgeAssignments()
    {
        return $this->morphMany(BadgeAssignment::class, 'recipient');
    }

    public function badges()
    {
        return $this->hasManyThrough(Badge::class, BadgeAssignment::class, 'recipient_id', 'id', 'id', 'badge_id')
            ->where('recipient_type', self::class);
    }
}
