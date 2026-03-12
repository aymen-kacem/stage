<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable, HasApiTokens;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'bio',
        'user_type',
        'company_name',
        'company_logo',
        'company_description',
        'website',
        'student_level',
        'xp',
        'video_cv_path',
        'skills',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'skills' => 'array',
        ];
    }

    // --- Core Social Relationships ---

    public function sentFriendRequests()
    {
        return $this->hasMany(FriendRequest::class, 'sender_id');
    }

    public function receivedFriendRequests()
    {
        return $this->hasMany(FriendRequest::class, 'receiver_id');
    }

    public function friendsSent()
    {
        return $this->belongsToMany(User::class, 'friend_requests', 'sender_id', 'receiver_id')
            ->wherePivot('status', 'accepted')
            ->withTimestamps();
    }

    public function friendsReceived()
    {
        return $this->belongsToMany(User::class, 'friend_requests', 'receiver_id', 'sender_id')
            ->wherePivot('status', 'accepted')
            ->withTimestamps();
    }

    public function getFriendsAttribute()
    {
        return $this->friendsSent->merge($this->friendsReceived);
    }

    public function friends()
    {
        return $this->getFriendsAttribute();
    }

    public function isFriendsWith(User $user)
    {
        return FriendRequest::where('status', 'accepted')
            ->where(function ($query) use ($user) {
                $query->where(function ($q) use ($user) {
                    $q->where('sender_id', $this->id)
                      ->where('receiver_id', $user->id);
                })->orWhere(function ($q) use ($user) {
                    $q->where('sender_id', $user->id)
                      ->where('receiver_id', $this->id);
                });
            })->exists();
    }

    // --- Advanced Features Relationships ---
    
    public function university()
    {
        return $this->belongsTo(University::class);
    }

    public function clubMemberships()
    {
        return $this->hasMany(ClubMember::class);
    }

    public function clubs()
    {
        return $this->belongsToMany(Club::class, 'club_members')
            ->withPivot('role', 'status')
            ->withTimestamps();
    }

    public function sponsorshipsSent()
    {
        return $this->hasMany(Sponsorship::class, 'sponsor_id');
    }

    public function eventAttendances()
    {
        return $this->hasMany(EventAttendee::class);
    }

    public function events()
    {
        return $this->belongsToMany(Event::class, 'event_attendees')
            ->withPivot('qr_code', 'status', 'checked_in_at')
            ->withTimestamps();
    }

    public function courses()
    {
        return $this->hasMany(Course::class);
    }

    public function studySessions()
    {
        return $this->hasMany(StudySession::class);
    }

    public function offers()
    {
        return $this->hasMany(Offer::class);
    }

    public function announcements()
    {
        return $this->hasMany(Announcement::class);
    }

    // Follow System: Students follow Sponsors
    public function follows()
    {
        return $this->belongsToMany(User::class, 'follows', 'student_id', 'sponsor_id')->withTimestamps();
    }

    public function followers()
    {
        return $this->belongsToMany(User::class, 'follows', 'sponsor_id', 'student_id')->withTimestamps();
    }

    // Helper to check if a user is a sponsor
    public function isSponsor()
    {
        return $this->user_type === 'sponsor' || $this->user_type === 'company';
    }

    // Helper to check if a user is a university
    public function isUniversity()
    {
        return in_array($this->user_type, ['university', 'publisher']);
    }

    // Helper to check if a user is a corporate/institutional entity that can be followed
    public function isFollowable()
    {
        return in_array($this->user_type, ['sponsor', 'company', 'university', 'publisher']);
    }

    // Helper to check if a user is a student
    public function isStudent()
    {
        return $this->user_type === 'student';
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
