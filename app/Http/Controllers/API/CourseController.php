<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CourseController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        
        // Get courses from friends
        $friendIds = $user->friends()->pluck('id');
        
        // Include own courses
        $courses = Course::whereIn('user_id', $friendIds->push($user->id))
            ->with('user:id,name,user_type')
            ->latest()
            ->get();

        return response()->json($courses);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'subject' => 'required|string',
            'education_level' => 'required|string',
            'file' => 'required|file|mimes:pdf,doc,docx,jpg,jpeg,png|max:10240',
        ]);

        if ($request->user()->user_type !== 'student') {
            return response()->json(['message' => 'Only students can upload courses.'], 403);
        }

        $path = $request->file('file')->store('courses');

        $course = Course::create([
            'user_id' => $request->user()->id,
            'title' => $request->title,
            'description' => $request->description,
            'subject' => $request->subject,
            'education_level' => $request->education_level,
            'file_path' => $path,
            'file_type' => $request->file('file')->getClientOriginalExtension(),
        ]);

        return response()->json($course, 201);
    }

    public function download(Course $course)
    {
        $user = auth()->user();

        // Security check: Only friends or owner can download
        if ($course->user_id !== $user->id && !$user->isFriendsWith($course->user)) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        return Storage::download($course->file_path, $course->title . '.' . $course->file_type);
    }
}
