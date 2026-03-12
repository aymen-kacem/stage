<?php

namespace App\DTOs;

class PostDTO
{
    public string $content;
    public int $author_id;
    public string $author_type;
    public ?string $media_path;
    public ?string $media_type;
    public ?int $opportunity_id;

    public function __construct(array $data)
    {
        $this->content = $data['content'];
        $this->author_id = (int)$data['author_id'];
        $this->author_type = $data['author_type']; // 'club' or 'user'
        $this->media_path = $data['media_path'] ?? null;
        $this->media_type = $data['media_type'] ?? null;
        $this->opportunity_id = isset($data['opportunity_id']) ? (int)$data['opportunity_id'] : null;
    }

    public function toArray(): array
    {
        $authorClass = $this->author_type === 'club' ? \App\Models\Club::class : \App\Models\User::class;
        
        return [
            'author_id' => $this->author_id,
            'author_type' => $authorClass,
            'content' => $this->content,
            'media_path' => $this->media_path,
            'media_type' => $this->media_type,
            'opportunity_id' => $this->opportunity_id,
        ];
    }
}
