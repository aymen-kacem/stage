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

        // Visible to all if not a student
        $query = Offer::with('user:id,name,company_name,company_logo')
            ->where(function($query) {
                $query->whereNull('valid_until')
                      ->orWhere('valid_until', '>', now());
            });

        // For students, restrict to followed corporate accounts as requested
        if ($user && $user->user_type === 'student') {
            $followedIds = $user->follows()->pluck('sponsor_id');
            $query->whereIn('user_id', $followedIds);
        }

        $offers = $query->latest()->get();

        return response()->json($offers);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'type' => 'required|in:discount,service,internship,job',
            'price_salary' => 'nullable|string',
            'valid_until' => 'nullable|date',
        ]);

        if (!in_array($request->user()->user_type, ['sponsor', 'company'])) {
            return response()->json(['message' => 'Only sponsors and companies can publish offers.'], 403);
        }

        $offer = Offer::create([
            'user_id' => $request->user()->id,
            'title' => $request->title,
            'description' => $request->description,
            'type' => $request->type,
            'price_salary' => $request->price_salary,
            'valid_until' => $request->valid_until,
        ]);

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
