<?php

namespace App\Http\Middleware;

use App\Models\Tenant;
use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ResolveTenant
{
    public function handle(Request $request, Closure $next): Response
    {
        $slug = $request->route('tenant');

        if (! $slug) {
            TenantContext::clear();

            return $next($request);
        }

        $tenant = Tenant::query()
            ->where('slug', $slug)
            ->whereIn('status', ['active', 'trial'])
            ->firstOrFail();

        TenantContext::set($tenant);
        $request->attributes->set('tenant', $tenant);

        $user = $request->user();
        if ($user && ! $user->is_superadmin) {
            if ((int) $user->tenant_id !== (int) $tenant->id) {
                abort(403, 'You do not belong to this clinic.');
            }
        }

        return $next($request);
    }
}
