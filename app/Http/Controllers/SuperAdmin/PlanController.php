<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use App\Support\Sequence;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PlanController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('SuperAdmin/Plans/Index', [
            'plans' => Plan::latest()->get(),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'price_monthly' => 'required|numeric|min:0',
            'max_users' => 'required|integer|min:1',
            'max_patients' => 'required|integer|min:1',
            'description' => 'nullable|string',
        ]);

        Plan::create([
            ...$data,
            'slug' => Sequence::slug($data['name']),
            'features' => ['opd', 'ipd', 'pharmacy', 'lab', 'billing', 'hr'],
            'is_active' => true,
        ]);

        return redirect()->back()->with('success', 'Plan created.');
    }

    public function update(Request $request, Plan $plan)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'price_monthly' => 'required|numeric|min:0',
            'max_users' => 'required|integer|min:1',
            'max_patients' => 'required|integer|min:1',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $plan->update($data);

        return redirect()->back()->with('success', 'Plan updated.');
    }
}
