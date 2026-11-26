<?php

namespace App\Policies;

use App\Models\Scan;
use App\Models\User;

class ScanPolicy
{
    /** Doctors can open any scan; patients only their own. */
    public function view(User $user, Scan $scan): bool
    {
        return $user->isDoctor() || $scan->patient_id === $user->id;
    }
}
