<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use App\Models\Tenant;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('SuperAdmin/Dashboard', [
            'stats' => [
                'tenants' => Tenant::count(),
                'active_tenants' => Tenant::whereIn('status', ['active', 'trial'])->count(),
                'plans' => Plan::count(),
                'users' => User::where('is_superadmin', false)->count(),
            ],
            'recentTenants' => Tenant::with('plan')->latest()->take(8)->get(),
        ]);
    }
}
