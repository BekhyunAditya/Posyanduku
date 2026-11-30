<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('children', function (Blueprint $table): void {
            $table->text('nik')->nullable()->change();
        });

        DB::table('children')
            ->whereNotNull('nik')
            ->orderBy('id')
            ->chunkById(100, function ($children): void {
                foreach ($children as $child) {
                    DB::table('children')
                        ->where('id', $child->id)
                        ->update(['nik' => Crypt::encryptString($child->nik)]);
                }
            });

        Schema::table('users', function (Blueprint $table): void {
            $table->timestamp('privacy_accepted_at')->nullable()->after('kader_verified_at');
        });
    }

    public function down(): void
    {
        DB::table('children')
            ->whereNotNull('nik')
            ->orderBy('id')
            ->chunkById(100, function ($children): void {
                foreach ($children as $child) {
                    DB::table('children')
                        ->where('id', $child->id)
                        ->update(['nik' => Crypt::decryptString($child->nik)]);
                }
            });

        Schema::table('children', function (Blueprint $table): void {
            $table->string('nik', 32)->nullable()->change();
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn('privacy_accepted_at');
        });
    }
};
