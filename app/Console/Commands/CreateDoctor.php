<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class CreateDoctor extends Command
{
    protected $signature = 'doctor:create {name} {email} {password?}';

    protected $description = 'Create a doctor account (doctors cannot self-register)';

    public function handle(): int
    {
        $password = $this->argument('password') ?? $this->secret('Password (min 8 chars)');

        if (strlen((string) $password) < 8) {
            $this->error('Password must be at least 8 characters.');

            return self::FAILURE;
        }

        User::create([
            'name' => $this->argument('name'),
            'email' => $this->argument('email'),
            'password' => $password,
            'role' => 'doctor',
        ]);

        $this->info('Doctor account created.');

        return self::SUCCESS;
    }
}
