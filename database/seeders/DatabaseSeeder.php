<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Demo accounts for local development only. Remove before production.
        User::updateOrCreate(['email' => 'doctor@example.com'], [
            'name' => 'Dr. Demo', 'password' => 'password', 'role' => 'doctor',
        ]);
        User::updateOrCreate(['email' => 'patient@example.com'], [
            'name' => 'Demo Patient', 'password' => 'password', 'role' => 'patient',
        ]);
    }
}
