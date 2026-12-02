<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['code', 'trigger_key', 'title', 'message', 'steps', 'is_active'])]
class AturanPanduan extends Model
{
    protected $table = 'aturan_panduan';

    protected function casts(): array
    {
        return [
            'steps' => 'array',
            'is_active' => 'boolean',
        ];
    }
}
