<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use Illuminate\Http\Request;

class OfferController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        // Fetch Professional Offers
        $query = Offer::with('user:id,name,company_name,company_logo,user_type')
            ->where(function($query) {
                $query->whereNull('valid_until')
                      ->orWhere('valid_until', '>', now());
            });

        // For students, restrict professional offers to followed corporate accounts as requested previously
        if ($user && $user->user_type === 'student') {
            $followedIds = $user->follows()->pluck('sponsor_id');
            $query->whereIn('user_id', $followedIds);
        }

        $offers = $query->latest()->get();

        // Fetch Club Role Openings (Visible to all students in Career Hub)
        $clubOpenings = \App\Models\ClubRoleOpening::with('club')
            ->where('status', 'open')
            ->latest()
            ->get()
            ->map(function($opening) {
                return [
                    'id' => $opening->id,
                    'is_club_opening' => true,
                    'title' => $opening->title,
                    'description' => $opening->description,
                    'type' => 'club_role',
                    'price_salary' => 'Contribution',
                    'valid_until' => null,
                    'user' => [
                        'id' => $opening->club->id,
                        'name' => $opening->club->name,
                        'company_name' => $opening->club->name,
                        'company_logo' => $opening->club->logo,
                    ],
                    'created_at' => $opening->created_at,
                ];
            });

        $combined = $offers->concat($clubOpenings)->sortByDesc('created_at')->values();

        return response()->json($combined);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'type' => 'required|in:discount,service,internship,job',
            'price_salary' => 'nullable|string',
            'valid_until' => 'nullable|date',
            'broadcast' => 'nullable|boolean',
        ]);

        if (!$request->user()->isFollowable()) {
            return response()->json(['message' => 'Only sponsors, companies, and universities can publish offers.'], 403);
        }

        $offer = Offer::create([
            'user_id' => $request->user()->id,
            'title' => $request->title,
            'description' => $request->description,
            'type' => $request->type,
            'price_salary' => $request->price_salary,
            'valid_until' => $request->valid_until,
        ]);

        if ($request->broadcast) {
            \App\Models\Post::create([
                'author_id' => $request->user()->id,
                'author_type' => \App\Models\User::class,
                'content' => "We just published a new opportunity: " . $request->title . "\nCheck out the offers hub for more details!",
                'opportunity_id' => $offer->id,
            ]);
        }

        return response()->json($offer, 201);
    }

    public function destroy(Offer $offer)
    {
        if ($offer->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $offer->delete();

        return response()->json(['message' => 'Offer deleted successfully.']);
    }
    public function myOffers(Request $request)
    {
        $offers = Offer::where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($offers);
    }
}
