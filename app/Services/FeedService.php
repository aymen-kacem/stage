<?php

namespace App\Services;

use App\Models\Post;
use App\Models\PostLike;
use App\Models\PostComment;
use App\Models\User;
use App\Models\Club;
use Illuminate\Support\Facades\Auth;
use Exception;

class FeedService
{
    /**
     * Create a new post.
     * 
     * @param array $data
     * @param User $creator
     * @return Post
     */
    public function createPost(array $data, User $creator): Post
    {
        // 1. Author verification (simplified policy check)
        if ($data['author_type'] === Club::class) {
            $club = Club::findOrFail($data['author_id']);
            $isManager = $club->members()->where('user_id', $creator->id)
                ->whereIn('role', ['president', 'admin'])
                ->exists();
            
            if (!$isManager) {
                throw new Exception('Unauthorized. Only club managers can post as the club.');
            }
        } else {
            if ($data['author_id'] != $creator->id) {
                throw new Exception('Unauthorized. Cannot post as another user.');
            }
        }

        // 2. Persist post
        return Post::create([
            'author_id' => $data['author_id'],
            'author_type' => $data['author_type'],
            'content' => $data['content'],
            'media_path' => $data['media_path'] ?? null,
            'media_type' => $data['media_type'] ?? null,
            'opportunity_id' => $data['opportunity_id'] ?? null,
        ]);
    }

    /**
     * Toggle a like on a post for a specific user.
     * 
     * @param int $postId
     * @param int $userId
     * @return bool (true if liked, false if unliked)
     */
    public function toggleLike(int $postId, int $userId): bool
    {
        $like = PostLike::where('post_id', $postId)->where('user_id', $userId)->first();

        if ($like) {
            $like->delete();
            return false;
        }

        PostLike::create(['post_id' => $postId, 'user_id' => $userId]);
        return true;
    }

    /**
     * Comment on a post.
     * 
     * @param int $postId
     * @param int $userId
     * @param string $content
     * @return PostComment
     */
    public function comment(int $postId, int $userId, string $content): PostComment
    {
        return PostComment::create([
            'post_id' => $postId,
            'user_id' => $userId,
            'content' => $content,
        ]);
    }
}
