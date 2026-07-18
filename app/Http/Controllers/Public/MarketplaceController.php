<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MarketplaceController extends Controller
{
    public function home(Request $request): Response
    {
        $cities = Tenant::query()
            ->whereIn('status', ['active', 'trial'])
            ->whereNotNull('city')
            ->where('city', '!=', '')
            ->selectRaw('city, COUNT(*) as clinics_count')
            ->groupBy('city')
            ->orderBy('city')
            ->get();

        $specialties = User::query()
            ->where('role_key', 'doctor')
            ->where('is_active', true)
            ->where('is_listed', true)
            ->whereNotNull('specialist')
            ->where('specialist', '!=', '')
            ->distinct()
            ->orderBy('specialist')
            ->pluck('specialist');

        $featuredDoctors = User::query()
            ->with(['tenant:id,name,slug,city,address'])
            ->where('role_key', 'doctor')
            ->where('is_active', true)
            ->where('is_listed', true)
            ->whereHas('tenant', fn ($q) => $q->whereIn('status', ['active', 'trial']))
            ->orderBy('name')
            ->limit(8)
            ->get(['id', 'tenant_id', 'name', 'specialist', 'consultation_fee', 'bio']);

        return Inertia::render('Public/Home', [
            'cities' => $cities,
            'specialties' => $specialties,
            'featuredDoctors' => $featuredDoctors,
            'filters' => [
                'q' => $request->input('q', ''),
                'specialty' => $request->input('specialty', ''),
                'city' => $request->input('city', ''),
            ],
            'canLogin' => true,
        ]);
    }

    public function city(string $city, Request $request): Response
    {
        $cityName = urldecode($city);

        $tenants = Tenant::query()
            ->whereIn('status', ['active', 'trial'])
            ->whereRaw('LOWER(city) = ?', [mb_strtolower($cityName)])
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'city', 'address', 'phone']);

        $query = User::query()
            ->with(['tenant:id,name,slug,city,address'])
            ->where('role_key', 'doctor')
            ->where('is_active', true)
            ->where('is_listed', true)
            ->whereHas('tenant', function ($q) use ($cityName) {
                $q->whereIn('status', ['active', 'trial'])
                    ->whereRaw('LOWER(city) = ?', [mb_strtolower($cityName)]);
            });

        if ($request->filled('specialty')) {
            $query->where('specialist', $request->input('specialty'));
        }

        if ($request->filled('q')) {
            $q = '%'.$request->input('q').'%';
            $query->where(function ($builder) use ($q) {
                $builder->where('name', 'like', $q)
                    ->orWhere('specialist', 'like', $q);
            });
        }

        $doctors = $query->orderBy('name')->paginate(12)->withQueryString();

        $specialties = User::query()
            ->where('role_key', 'doctor')
            ->where('is_active', true)
            ->where('is_listed', true)
            ->whereHas('tenant', function ($q) use ($cityName) {
                $q->whereIn('status', ['active', 'trial'])
                    ->whereRaw('LOWER(city) = ?', [mb_strtolower($cityName)]);
            })
            ->whereNotNull('specialist')
            ->distinct()
            ->orderBy('specialist')
            ->pluck('specialist');

        return Inertia::render('Public/City', [
            'city' => $cityName,
            'clinics' => $tenants,
            'doctors' => $doctors,
            'specialties' => $specialties,
            'filters' => [
                'q' => $request->input('q', ''),
                'specialty' => $request->input('specialty', ''),
            ],
        ]);
    }

    public function doctor(int $doctor): Response
    {
        $user = User::query()
            ->with(['tenant:id,name,slug,city,address,phone,email'])
            ->where('role_key', 'doctor')
            ->where('is_active', true)
            ->where('is_listed', true)
            ->whereHas('tenant', fn ($q) => $q->whereIn('status', ['active', 'trial']))
            ->findOrFail($doctor);

        return Inertia::render('Public/DoctorShow', [
            'doctor' => [
                'id' => $user->id,
                'name' => $user->name,
                'specialist' => $user->specialist,
                'consultation_fee' => $user->consultation_fee,
                'bio' => $user->bio,
                'tenant' => $user->tenant,
            ],
        ]);
    }

    public function search(Request $request): Response
    {
        $query = User::query()
            ->with(['tenant:id,name,slug,city,address'])
            ->where('role_key', 'doctor')
            ->where('is_active', true)
            ->where('is_listed', true)
            ->whereHas('tenant', fn ($q) => $q->whereIn('status', ['active', 'trial']));

        if ($request->filled('city')) {
            $city = $request->input('city');
            $query->whereHas('tenant', fn ($q) => $q->whereRaw('LOWER(city) = ?', [mb_strtolower($city)]));
        }

        if ($request->filled('specialty')) {
            $query->where('specialist', $request->input('specialty'));
        }

        if ($request->filled('q')) {
            $q = '%'.$request->input('q').'%';
            $query->where(function ($builder) use ($q) {
                $builder->where('name', 'like', $q)
                    ->orWhere('specialist', 'like', $q)
                    ->orWhereHas('tenant', fn ($t) => $t->where('name', 'like', $q)->orWhere('city', 'like', $q));
            });
        }

        return Inertia::render('Public/Search', [
            'doctors' => $query->orderBy('name')->paginate(12)->withQueryString(),
            'filters' => $request->only(['q', 'city', 'specialty']),
            'cities' => Tenant::query()
                ->whereIn('status', ['active', 'trial'])
                ->whereNotNull('city')
                ->distinct()
                ->orderBy('city')
                ->pluck('city'),
            'specialties' => User::query()
                ->where('role_key', 'doctor')
                ->where('is_active', true)
                ->where('is_listed', true)
                ->whereNotNull('specialist')
                ->distinct()
                ->orderBy('specialist')
                ->pluck('specialist'),
        ]);
    }
}
