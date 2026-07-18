<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureNotPatient
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->role_key === 'patient') {
            return redirect()->route('tenant.patient.dashboard', [
                'tenant' => $request->route('tenant'),
            ]);
        }

        return $next($request);
    }
}
