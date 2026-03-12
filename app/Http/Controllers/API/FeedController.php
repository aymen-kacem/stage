<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\FeedService;
use App\Repositories\FeedRepository;
use App\DTOs\PostDTO;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Exception;

class FeedController extends Controller
{
    protected FeedService $feedService;
    protected FeedRepository $feedRepository;

    public function __construct(FeedService $feedService, FeedRepository $feedRepository)
    {
        $this->feedService = $feedService;
        $this->feedRepository = $feedRepository;
    }

    /**
     * Get the campus feed.
     */
    public function index(Request $request)
    {
        $posts = $this->feedRepository->getCampusFeed(Auth::id(), (int)$request->get('per_page', 10));
        return response()->json($posts);
    }

    /**
     * Create a new post.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'content' => 'required|string',
            'author_id' => 'required|integer',
            'author_type' => 'required|string|in:user,club',
            'media_path' => 'nullable|string',
            'media_type' => 'nullable|string',
            'opportunity_id' => 'nullable|integer|exists:offers,id',
        ]);

        try {
            $dto = new PostDTO($validated);
            $post = $this->feedService->createPost($dto->toArray(), Auth::user());
            
            return response()->json($post->load('author'), 201);
        } catch (Exception $e) {
            return response()->json(['message' => 'Failed to create post', 'error' => $e->getMessage()], 403);
        }
    }

    /**
     * Like/Unlike a post.
     */
    public function toggleLike($postId)
    {
        $isLiked = $this->feedService->toggleLike((int)$postId, Auth::id());
        return response()->json(['liked' => $isLiked]);
    }

    /**
     * Comment on a post.
     */
    public function comment(Request $request, $postId)
    {
        $validated = $request->validate(['content' => 'required|string']);

        try {
            $comment = $this->feedService->comment((int)$postId, Auth::id(), $validated['content']);
            return response()->json($comment->load('user'), 201);
        } catch (Exception $e) {
            return response()->json(['message' => 'Failed to add comment', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Get posts by a specific author.
     */
    public function authorPosts(Request $request, $authorId)
    {
        $authorType = $request->get('type', 'user'); // 'user' or 'club'
        $posts = $this->feedRepository->getPostsByAuthor((int)$authorId, $authorType, (int)$request->get('per_page', 10));
        return response()->json($posts);
    }
}
