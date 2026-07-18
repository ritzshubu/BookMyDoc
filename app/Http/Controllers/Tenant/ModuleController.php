<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Ambulance;
use App\Models\AmbulanceCall;
use App\Models\Attendance;
use App\Models\Bed;
use App\Models\BirthRecord;
use App\Models\BloodBag;
use App\Models\BloodDonor;
use App\Models\Branch;
use App\Models\CalendarEvent;
use App\Models\Certificate;
use App\Models\CmsPage;
use App\Models\DeathRecord;
use App\Models\Department;
use App\Models\Designation;
use App\Models\DutyRoster;
use App\Models\DutyShift;
use App\Models\FrontOfficeLog;
use App\Models\InventoryItem;
use App\Models\IpdAdmission;
use App\Models\LabOrder;
use App\Models\LabTest;
use App\Models\Leave;
use App\Models\LeaveType;
use App\Models\LiveConsultation;
use App\Models\Medicine;
use App\Models\MedicineStock;
use App\Models\Notice;
use App\Models\Referral;
use App\Models\Tpa;
use App\Models\Ward;
use App\Support\Sequence;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ModuleController extends Controller
{
    public function index(string $tenant, string $resource): Response
    {
        $config = $this->resolveResource($resource);

        $query = $config['model']::query()->latest();

        if (! empty($config['with'])) {
            $query->with($config['with']);
        }

        return Inertia::render('Tenant/Modules/Index', [
            'resource' => $resource,
            'title' => $config['title'],
            'fields' => $config['fields'],
            'items' => $query->paginate(20),
        ]);
    }

    public function store(string $tenant, string $resource, Request $request): RedirectResponse
    {
        $config = $this->resolveResource($resource);
        $data = $request->validate($config['rules']);

        if ($resource === 'ipd') {
            DB::transaction(function () use ($data) {
                $admission = IpdAdmission::create([
                    ...$data,
                    'case_id' => Sequence::caseId(TenantContext::id(), 'IPD'),
                    'admitted_at' => now(),
                    'status' => 'admitted',
                ]);

                if (! empty($data['bed_id'])) {
                    Bed::whereKey($data['bed_id'])->update(['status' => 'occupied']);
                }
            });
        } elseif ($resource === 'front-office') {
            $config['model']::create([
                ...$data,
                'created_by' => $request->user()?->id,
            ]);
        } elseif ($resource === 'cms-pages' && empty($data['slug']) && ! empty($data['title'])) {
            $config['model']::create([
                ...$data,
                'slug' => Str::slug($data['title']),
            ]);
        } else {
            $config['model']::create($data);
        }

        return redirect()->back()->with('success', "{$config['title']} created.");
    }

    public function update(string $tenant, string $resource, int $id, Request $request): RedirectResponse
    {
        $config = $this->resolveResource($resource);
        $data = $request->validate($config['rules']);
        $item = $config['model']::findOrFail($id);

        if ($resource === 'cms-pages' && empty($data['slug'] ?? null) && ! empty($data['title'])) {
            $data['slug'] = Str::slug($data['title']);
        }

        $item->update($data);

        return redirect()->back()->with('success', "{$config['title']} updated.");
    }

    public function destroy(string $tenant, string $resource, int $id): RedirectResponse
    {
        $config = $this->resolveResource($resource);
        $item = $config['model']::findOrFail($id);
        $item->delete();

        return redirect()->back()->with('success', "{$config['title']} deleted.");
    }

    public function discharge(string $tenant, int $id, Request $request): RedirectResponse
    {
        $data = $request->validate([
            'discharge_note' => 'nullable|string',
        ]);

        DB::transaction(function () use ($id, $data) {
            $admission = IpdAdmission::findOrFail($id);

            $admission->update([
                'discharged_at' => now(),
                'discharge_note' => $data['discharge_note'] ?? null,
                'status' => 'discharged',
            ]);

            if ($admission->bed_id) {
                Bed::whereKey($admission->bed_id)->update(['status' => 'available']);
            }
        });

        return redirect()->back()->with('success', 'Patient discharged from IPD.');
    }

    protected function resolveResource(string $resource): array
    {
        $config = $this->resources()[$resource] ?? null;

        abort_unless($config, 404, 'Unknown module resource.');

        return $config;
    }

    protected function resources(): array
    {
        return [
            'wards' => [
                'model' => Ward::class,
                'title' => 'Wards',
                'with' => ['beds'],
                'fields' => [
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                    ['name' => 'type', 'label' => 'Type', 'type' => 'text'],
                ],
                'rules' => [
                    'name' => 'required|string|max:255',
                    'type' => 'nullable|string|max:255',
                ],
            ],
            'beds' => [
                'model' => Bed::class,
                'title' => 'Beds',
                'with' => ['ward'],
                'fields' => [
                    ['name' => 'ward_id', 'label' => 'Ward', 'type' => 'select', 'relation' => 'wards'],
                    ['name' => 'bed_number', 'label' => 'Bed Number', 'type' => 'text'],
                    ['name' => 'charge_per_day', 'label' => 'Charge/Day', 'type' => 'number'],
                    ['name' => 'status', 'label' => 'Status', 'type' => 'select', 'options' => ['available', 'occupied', 'maintenance']],
                ],
                'rules' => [
                    'ward_id' => 'required|exists:wards,id',
                    'bed_number' => 'required|string|max:50',
                    'charge_per_day' => 'nullable|numeric|min:0',
                    'status' => 'nullable|in:available,occupied,maintenance',
                ],
            ],
            'ipd' => [
                'model' => IpdAdmission::class,
                'title' => 'IPD Admissions',
                'with' => ['patient', 'doctor', 'bed.ward'],
                'fields' => [
                    ['name' => 'patient_id', 'label' => 'Patient', 'type' => 'select', 'relation' => 'patients'],
                    ['name' => 'doctor_id', 'label' => 'Doctor', 'type' => 'select', 'relation' => 'doctors'],
                    ['name' => 'bed_id', 'label' => 'Bed', 'type' => 'select', 'relation' => 'beds'],
                    ['name' => 'admission_note', 'label' => 'Admission Note', 'type' => 'textarea'],
                ],
                'rules' => [
                    'patient_id' => 'required|exists:patients,id',
                    'doctor_id' => 'nullable|exists:users,id',
                    'bed_id' => 'nullable|exists:beds,id',
                    'admission_note' => 'nullable|string',
                ],
            ],
            'medicines' => [
                'model' => Medicine::class,
                'title' => 'Medicines',
                'fields' => [
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                    ['name' => 'generic_name', 'label' => 'Generic Name', 'type' => 'text'],
                    ['name' => 'category', 'label' => 'Category', 'type' => 'text'],
                    ['name' => 'unit', 'label' => 'Unit', 'type' => 'text'],
                    ['name' => 'sale_price', 'label' => 'Sale Price', 'type' => 'number'],
                    ['name' => 'purchase_price', 'label' => 'Purchase Price', 'type' => 'number'],
                    ['name' => 'reorder_level', 'label' => 'Reorder Level', 'type' => 'number'],
                ],
                'rules' => [
                    'name' => 'required|string|max:255',
                    'generic_name' => 'nullable|string|max:255',
                    'category' => 'nullable|string|max:100',
                    'unit' => 'nullable|string|max:50',
                    'sale_price' => 'nullable|numeric|min:0',
                    'purchase_price' => 'nullable|numeric|min:0',
                    'reorder_level' => 'nullable|integer|min:0',
                ],
            ],
            'medicine-stocks' => [
                'model' => MedicineStock::class,
                'title' => 'Medicine Stock',
                'with' => ['medicine'],
                'fields' => [
                    ['name' => 'medicine_id', 'label' => 'Medicine', 'type' => 'select', 'relation' => 'medicines'],
                    ['name' => 'batch_no', 'label' => 'Batch No', 'type' => 'text'],
                    ['name' => 'expiry_date', 'label' => 'Expiry Date', 'type' => 'date'],
                    ['name' => 'quantity', 'label' => 'Quantity', 'type' => 'number'],
                    ['name' => 'type', 'label' => 'Type', 'type' => 'select', 'options' => ['in', 'out', 'bad']],
                    ['name' => 'notes', 'label' => 'Notes', 'type' => 'textarea'],
                ],
                'rules' => [
                    'medicine_id' => 'required|exists:medicines,id',
                    'batch_no' => 'nullable|string|max:100',
                    'expiry_date' => 'nullable|date',
                    'quantity' => 'required|integer',
                    'type' => 'nullable|in:in,out,bad',
                    'notes' => 'nullable|string',
                ],
            ],
            'lab-tests' => [
                'model' => LabTest::class,
                'title' => 'Lab Tests',
                'fields' => [
                    ['name' => 'type', 'label' => 'Type', 'type' => 'select', 'options' => ['pathology', 'radiology']],
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                    ['name' => 'code', 'label' => 'Code', 'type' => 'text'],
                    ['name' => 'charge', 'label' => 'Charge', 'type' => 'number'],
                    ['name' => 'sample_type', 'label' => 'Sample Type', 'type' => 'text'],
                ],
                'rules' => [
                    'type' => 'required|in:pathology,radiology',
                    'name' => 'required|string|max:255',
                    'code' => 'nullable|string|max:50',
                    'charge' => 'nullable|numeric|min:0',
                    'sample_type' => 'nullable|string|max:100',
                ],
            ],
            'lab-orders' => [
                'model' => LabOrder::class,
                'title' => 'Lab Orders',
                'with' => ['patient', 'labTest', 'doctor'],
                'fields' => [
                    ['name' => 'patient_id', 'label' => 'Patient', 'type' => 'select', 'relation' => 'patients'],
                    ['name' => 'lab_test_id', 'label' => 'Lab Test', 'type' => 'select', 'relation' => 'lab_tests'],
                    ['name' => 'doctor_id', 'label' => 'Doctor', 'type' => 'select', 'relation' => 'doctors'],
                    ['name' => 'case_id', 'label' => 'Case ID', 'type' => 'text'],
                    ['name' => 'status', 'label' => 'Status', 'type' => 'select', 'options' => ['ordered', 'sample_collected', 'completed', 'cancelled']],
                    ['name' => 'report', 'label' => 'Report', 'type' => 'textarea'],
                ],
                'rules' => [
                    'patient_id' => 'required|exists:patients,id',
                    'lab_test_id' => 'required|exists:lab_tests,id',
                    'doctor_id' => 'nullable|exists:users,id',
                    'case_id' => 'nullable|string|max:50',
                    'status' => 'nullable|in:ordered,sample_collected,completed,cancelled',
                    'report' => 'nullable|string',
                ],
            ],
            'departments' => [
                'model' => Department::class,
                'title' => 'Departments',
                'fields' => [
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                ],
                'rules' => ['name' => 'required|string|max:255'],
            ],
            'designations' => [
                'model' => Designation::class,
                'title' => 'Designations',
                'fields' => [
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                ],
                'rules' => ['name' => 'required|string|max:255'],
            ],
            'leave-types' => [
                'model' => LeaveType::class,
                'title' => 'Leave Types',
                'fields' => [
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                    ['name' => 'days_allowed', 'label' => 'Days Allowed', 'type' => 'number'],
                ],
                'rules' => [
                    'name' => 'required|string|max:255',
                    'days_allowed' => 'nullable|integer|min:0',
                ],
            ],
            'leaves' => [
                'model' => Leave::class,
                'title' => 'Leaves',
                'with' => ['user', 'leaveType'],
                'fields' => [
                    ['name' => 'user_id', 'label' => 'Staff', 'type' => 'select', 'relation' => 'staff'],
                    ['name' => 'leave_type_id', 'label' => 'Leave Type', 'type' => 'select', 'relation' => 'leave_types'],
                    ['name' => 'from_date', 'label' => 'From', 'type' => 'date'],
                    ['name' => 'to_date', 'label' => 'To', 'type' => 'date'],
                    ['name' => 'reason', 'label' => 'Reason', 'type' => 'textarea'],
                    ['name' => 'status', 'label' => 'Status', 'type' => 'text'],
                ],
                'rules' => [
                    'user_id' => 'required|exists:users,id',
                    'leave_type_id' => 'required|exists:leave_types,id',
                    'from_date' => 'required|date',
                    'to_date' => 'required|date|after_or_equal:from_date',
                    'reason' => 'nullable|string',
                    'status' => 'nullable|string|max:50',
                ],
            ],
            'attendances' => [
                'model' => Attendance::class,
                'title' => 'Attendance',
                'with' => ['user'],
                'fields' => [
                    ['name' => 'user_id', 'label' => 'Staff', 'type' => 'select', 'relation' => 'staff'],
                    ['name' => 'date', 'label' => 'Date', 'type' => 'date'],
                    ['name' => 'check_in', 'label' => 'Check In', 'type' => 'time'],
                    ['name' => 'check_out', 'label' => 'Check Out', 'type' => 'time'],
                    ['name' => 'status', 'label' => 'Status', 'type' => 'text'],
                    ['name' => 'method', 'label' => 'Method', 'type' => 'text'],
                ],
                'rules' => [
                    'user_id' => 'required|exists:users,id',
                    'date' => 'required|date',
                    'check_in' => 'nullable|date_format:H:i',
                    'check_out' => 'nullable|date_format:H:i',
                    'status' => 'nullable|string|max:50',
                    'method' => 'nullable|string|max:50',
                ],
            ],
            'duty-shifts' => [
                'model' => DutyShift::class,
                'title' => 'Duty Shifts',
                'fields' => [
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                    ['name' => 'start_time', 'label' => 'Start Time', 'type' => 'time'],
                    ['name' => 'end_time', 'label' => 'End Time', 'type' => 'time'],
                ],
                'rules' => [
                    'name' => 'required|string|max:255',
                    'start_time' => 'required|date_format:H:i',
                    'end_time' => 'required|date_format:H:i',
                ],
            ],
            'duty-rosters' => [
                'model' => DutyRoster::class,
                'title' => 'Duty Rosters',
                'with' => ['user', 'shift'],
                'fields' => [
                    ['name' => 'user_id', 'label' => 'Staff', 'type' => 'select', 'relation' => 'staff'],
                    ['name' => 'duty_shift_id', 'label' => 'Shift', 'type' => 'select', 'relation' => 'duty_shifts'],
                    ['name' => 'date', 'label' => 'Date', 'type' => 'date'],
                ],
                'rules' => [
                    'user_id' => 'required|exists:users,id',
                    'duty_shift_id' => 'required|exists:duty_shifts,id',
                    'date' => 'required|date',
                ],
            ],
            'calendar-events' => [
                'model' => CalendarEvent::class,
                'title' => 'Calendar Events',
                'fields' => [
                    ['name' => 'type', 'label' => 'Type', 'type' => 'text'],
                    ['name' => 'title', 'label' => 'Title', 'type' => 'text'],
                    ['name' => 'start_date', 'label' => 'Start Date', 'type' => 'date'],
                    ['name' => 'end_date', 'label' => 'End Date', 'type' => 'date'],
                    ['name' => 'description', 'label' => 'Description', 'type' => 'textarea'],
                    ['name' => 'show_on_front', 'label' => 'Show on Front', 'type' => 'boolean'],
                ],
                'rules' => [
                    'type' => 'nullable|string|max:100',
                    'title' => 'required|string|max:255',
                    'start_date' => 'required|date',
                    'end_date' => 'nullable|date|after_or_equal:start_date',
                    'description' => 'nullable|string',
                    'show_on_front' => 'boolean',
                ],
            ],
            'inventory-items' => [
                'model' => InventoryItem::class,
                'title' => 'Inventory Items',
                'fields' => [
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                    ['name' => 'category', 'label' => 'Category', 'type' => 'text'],
                    ['name' => 'unit', 'label' => 'Unit', 'type' => 'text'],
                    ['name' => 'quantity', 'label' => 'Quantity', 'type' => 'number'],
                    ['name' => 'unit_price', 'label' => 'Unit Price', 'type' => 'number'],
                ],
                'rules' => [
                    'name' => 'required|string|max:255',
                    'category' => 'nullable|string|max:100',
                    'unit' => 'nullable|string|max:50',
                    'quantity' => 'nullable|integer|min:0',
                    'unit_price' => 'nullable|numeric|min:0',
                ],
            ],
            'blood-donors' => [
                'model' => BloodDonor::class,
                'title' => 'Blood Donors',
                'fields' => [
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                    ['name' => 'blood_group', 'label' => 'Blood Group', 'type' => 'text'],
                    ['name' => 'phone', 'label' => 'Phone', 'type' => 'text'],
                    ['name' => 'last_donation', 'label' => 'Last Donation', 'type' => 'date'],
                ],
                'rules' => [
                    'name' => 'required|string|max:255',
                    'blood_group' => 'nullable|string|max:10',
                    'phone' => 'nullable|string|max:50',
                    'last_donation' => 'nullable|date',
                ],
            ],
            'blood-bags' => [
                'model' => BloodBag::class,
                'title' => 'Blood Bags',
                'fields' => [
                    ['name' => 'blood_donor_id', 'label' => 'Donor', 'type' => 'select', 'relation' => 'blood_donors'],
                    ['name' => 'bag_no', 'label' => 'Bag No', 'type' => 'text'],
                    ['name' => 'blood_group', 'label' => 'Blood Group', 'type' => 'text'],
                    ['name' => 'component', 'label' => 'Component', 'type' => 'text'],
                    ['name' => 'status', 'label' => 'Status', 'type' => 'text'],
                    ['name' => 'expiry_date', 'label' => 'Expiry Date', 'type' => 'date'],
                ],
                'rules' => [
                    'blood_donor_id' => 'nullable|exists:blood_donors,id',
                    'bag_no' => 'required|string|max:100',
                    'blood_group' => 'nullable|string|max:10',
                    'component' => 'nullable|string|max:100',
                    'status' => 'nullable|string|max:50',
                    'expiry_date' => 'nullable|date',
                ],
            ],
            'ambulances' => [
                'model' => Ambulance::class,
                'title' => 'Ambulances',
                'fields' => [
                    ['name' => 'vehicle_no', 'label' => 'Vehicle No', 'type' => 'text'],
                    ['name' => 'model', 'label' => 'Model', 'type' => 'text'],
                    ['name' => 'driver_name', 'label' => 'Driver Name', 'type' => 'text'],
                    ['name' => 'driver_phone', 'label' => 'Driver Phone', 'type' => 'text'],
                    ['name' => 'status', 'label' => 'Status', 'type' => 'text'],
                ],
                'rules' => [
                    'vehicle_no' => 'required|string|max:50',
                    'model' => 'nullable|string|max:100',
                    'driver_name' => 'nullable|string|max:255',
                    'driver_phone' => 'nullable|string|max:50',
                    'status' => 'nullable|string|max:50',
                ],
            ],
            'ambulance-calls' => [
                'model' => AmbulanceCall::class,
                'title' => 'Ambulance Calls',
                'with' => ['ambulance'],
                'fields' => [
                    ['name' => 'ambulance_id', 'label' => 'Ambulance', 'type' => 'select', 'relation' => 'ambulances'],
                    ['name' => 'patient_id', 'label' => 'Patient', 'type' => 'select', 'relation' => 'patients'],
                    ['name' => 'from_address', 'label' => 'From', 'type' => 'text'],
                    ['name' => 'to_address', 'label' => 'To', 'type' => 'text'],
                    ['name' => 'called_at', 'label' => 'Called At', 'type' => 'datetime'],
                    ['name' => 'charge', 'label' => 'Charge', 'type' => 'number'],
                    ['name' => 'status', 'label' => 'Status', 'type' => 'text'],
                ],
                'rules' => [
                    'ambulance_id' => 'nullable|exists:ambulances,id',
                    'patient_id' => 'nullable|exists:patients,id',
                    'from_address' => 'nullable|string|max:255',
                    'to_address' => 'nullable|string|max:255',
                    'called_at' => 'nullable|date',
                    'charge' => 'nullable|numeric|min:0',
                    'status' => 'nullable|string|max:50',
                ],
            ],
            'birth-records' => [
                'model' => BirthRecord::class,
                'title' => 'Birth Records',
                'fields' => [
                    ['name' => 'child_name', 'label' => 'Child Name', 'type' => 'text'],
                    ['name' => 'gender', 'label' => 'Gender', 'type' => 'text'],
                    ['name' => 'born_at', 'label' => 'Born At', 'type' => 'datetime'],
                    ['name' => 'mother_name', 'label' => 'Mother Name', 'type' => 'text'],
                    ['name' => 'father_name', 'label' => 'Father Name', 'type' => 'text'],
                    ['name' => 'weight_kg', 'label' => 'Weight (kg)', 'type' => 'number'],
                ],
                'rules' => [
                    'child_name' => 'required|string|max:255',
                    'gender' => 'nullable|string|max:20',
                    'born_at' => 'required|date',
                    'mother_name' => 'nullable|string|max:255',
                    'father_name' => 'nullable|string|max:255',
                    'weight_kg' => 'nullable|numeric|min:0',
                ],
            ],
            'death-records' => [
                'model' => DeathRecord::class,
                'title' => 'Death Records',
                'fields' => [
                    ['name' => 'patient_id', 'label' => 'Patient', 'type' => 'select', 'relation' => 'patients'],
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                    ['name' => 'died_at', 'label' => 'Died At', 'type' => 'datetime'],
                    ['name' => 'cause', 'label' => 'Cause', 'type' => 'textarea'],
                ],
                'rules' => [
                    'patient_id' => 'nullable|exists:patients,id',
                    'name' => 'required|string|max:255',
                    'died_at' => 'required|date',
                    'cause' => 'nullable|string',
                ],
            ],
            'front-office' => [
                'model' => FrontOfficeLog::class,
                'title' => 'Front Office',
                'fields' => [
                    ['name' => 'type', 'label' => 'Type', 'type' => 'text'],
                    ['name' => 'subject', 'label' => 'Subject', 'type' => 'text'],
                    ['name' => 'body', 'label' => 'Body', 'type' => 'textarea'],
                    ['name' => 'contact_name', 'label' => 'Contact Name', 'type' => 'text'],
                    ['name' => 'contact_phone', 'label' => 'Contact Phone', 'type' => 'text'],
                    ['name' => 'status', 'label' => 'Status', 'type' => 'text'],
                ],
                'rules' => [
                    'type' => 'nullable|string|max:100',
                    'subject' => 'required|string|max:255',
                    'body' => 'nullable|string',
                    'contact_name' => 'nullable|string|max:255',
                    'contact_phone' => 'nullable|string|max:50',
                    'status' => 'nullable|string|max:50',
                ],
            ],
            'notices' => [
                'model' => Notice::class,
                'title' => 'Notices',
                'fields' => [
                    ['name' => 'title', 'label' => 'Title', 'type' => 'text'],
                    ['name' => 'body', 'label' => 'Body', 'type' => 'textarea'],
                    ['name' => 'publish_date', 'label' => 'Publish Date', 'type' => 'date'],
                    ['name' => 'is_active', 'label' => 'Active', 'type' => 'boolean'],
                ],
                'rules' => [
                    'title' => 'required|string|max:255',
                    'body' => 'nullable|string',
                    'publish_date' => 'nullable|date',
                    'is_active' => 'boolean',
                ],
            ],
            'certificates' => [
                'model' => Certificate::class,
                'title' => 'Certificates',
                'fields' => [
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                    ['name' => 'type', 'label' => 'Type', 'type' => 'text'],
                    ['name' => 'template_html', 'label' => 'Template HTML', 'type' => 'textarea'],
                ],
                'rules' => [
                    'name' => 'required|string|max:255',
                    'type' => 'nullable|string|max:100',
                    'template_html' => 'nullable|string',
                ],
            ],
            'tpas' => [
                'model' => Tpa::class,
                'title' => 'TPAs',
                'fields' => [
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                    ['name' => 'code', 'label' => 'Code', 'type' => 'text'],
                    ['name' => 'contact', 'label' => 'Contact', 'type' => 'text'],
                    ['name' => 'discount_percent', 'label' => 'Discount %', 'type' => 'number'],
                ],
                'rules' => [
                    'name' => 'required|string|max:255',
                    'code' => 'nullable|string|max:50',
                    'contact' => 'nullable|string|max:255',
                    'discount_percent' => 'nullable|numeric|min:0|max:100',
                ],
            ],
            'referrals' => [
                'model' => Referral::class,
                'title' => 'Referrals',
                'fields' => [
                    ['name' => 'person_name', 'label' => 'Person Name', 'type' => 'text'],
                    ['name' => 'phone', 'label' => 'Phone', 'type' => 'text'],
                    ['name' => 'category', 'label' => 'Category', 'type' => 'text'],
                    ['name' => 'commission_percent', 'label' => 'Commission %', 'type' => 'number'],
                ],
                'rules' => [
                    'person_name' => 'required|string|max:255',
                    'phone' => 'nullable|string|max:50',
                    'category' => 'nullable|string|max:100',
                    'commission_percent' => 'nullable|numeric|min:0|max:100',
                ],
            ],
            'cms-pages' => [
                'model' => CmsPage::class,
                'title' => 'CMS Pages',
                'fields' => [
                    ['name' => 'title', 'label' => 'Title', 'type' => 'text'],
                    ['name' => 'slug', 'label' => 'Slug', 'type' => 'text'],
                    ['name' => 'content', 'label' => 'Content', 'type' => 'textarea'],
                    ['name' => 'is_published', 'label' => 'Published', 'type' => 'boolean'],
                ],
                'rules' => [
                    'title' => 'required|string|max:255',
                    'slug' => 'nullable|string|max:255',
                    'content' => 'nullable|string',
                    'is_published' => 'boolean',
                ],
            ],
            'live-consultations' => [
                'model' => LiveConsultation::class,
                'title' => 'Live Consultations',
                'with' => ['patient', 'doctor'],
                'fields' => [
                    ['name' => 'patient_id', 'label' => 'Patient', 'type' => 'select', 'relation' => 'patients'],
                    ['name' => 'doctor_id', 'label' => 'Doctor', 'type' => 'select', 'relation' => 'doctors'],
                    ['name' => 'title', 'label' => 'Title', 'type' => 'text'],
                    ['name' => 'scheduled_at', 'label' => 'Scheduled At', 'type' => 'datetime'],
                    ['name' => 'meeting_url', 'label' => 'Meeting URL', 'type' => 'text'],
                    ['name' => 'status', 'label' => 'Status', 'type' => 'text'],
                ],
                'rules' => [
                    'patient_id' => 'required|exists:patients,id',
                    'doctor_id' => 'required|exists:users,id',
                    'title' => 'required|string|max:255',
                    'scheduled_at' => 'required|date',
                    'meeting_url' => 'nullable|url|max:500',
                    'status' => 'nullable|string|max:50',
                ],
            ],
            'branches' => [
                'model' => Branch::class,
                'title' => 'Branches',
                'fields' => [
                    ['name' => 'name', 'label' => 'Name', 'type' => 'text'],
                    ['name' => 'code', 'label' => 'Code', 'type' => 'text'],
                    ['name' => 'address', 'label' => 'Address', 'type' => 'text'],
                    ['name' => 'phone', 'label' => 'Phone', 'type' => 'text'],
                    ['name' => 'is_home', 'label' => 'Home Branch', 'type' => 'boolean'],
                ],
                'rules' => [
                    'name' => 'required|string|max:255',
                    'code' => 'nullable|string|max:50',
                    'address' => 'nullable|string|max:500',
                    'phone' => 'nullable|string|max:50',
                    'is_home' => 'boolean',
                ],
            ],
        ];
    }
}
