<?php

namespace App\DTOs;

class ClubDTO
{
    public string $name;
    public string $category;
    public int $university_id;
    public ?string $description;
    public ?string $bank_details;

    public function __construct(array $data)
    {
        $this->name = $data['name'];
        $this->category = $data['category'];
        $this->university_id = (int)$data['university_id'];
        $this->description = $data['description'] ?? null;
        $this->bank_details = $data['bank_details'] ?? null;
    }

    /**
     * Convert DTO to array.
     * @return array
     */
    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'category' => $this->category,
            'university_id' => $this->university_id,
            'description' => $this->description,
            'bank_details' => $this->bank_details,
        ];
    }
}
