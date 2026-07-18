<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Charge;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Patient;
use App\Models\Payment;
use App\Support\Sequence;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BillingController extends Controller
{
    public function chargesIndex(string $tenant): Response
    {
        return Inertia::render('Tenant/Billing/Charges/Index', [
            'charges' => Charge::latest()->paginate(20),
        ]);
    }

    public function storeCharge(string $tenant, Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50',
            'category' => 'required|in:opd,ipd,pharmacy,pathology,radiology,procedure,other',
            'amount' => 'required|numeric|min:0',
            'is_active' => 'boolean',
        ]);

        Charge::create([
            ...$data,
            'is_active' => $data['is_active'] ?? true,
        ]);

        return redirect()->back()->with('success', 'Charge created.');
    }

    public function invoicesIndex(string $tenant, Request $request): Response
    {
        $query = Invoice::with('patient')->latest('invoice_date');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        return Inertia::render('Tenant/Billing/Invoices/Index', [
            'invoices' => $query->paginate(20)->withQueryString(),
            'filters' => $request->only('status'),
        ]);
    }

    public function createInvoice(string $tenant, Request $request): Response
    {
        return Inertia::render('Tenant/Billing/Invoices/Create', [
            'patients' => Patient::where('is_active', true)->orderBy('first_name')->get(['id', 'first_name', 'last_name', 'mrn']),
            'charges' => Charge::where('is_active', true)->orderBy('name')->get(),
            'prefill' => $request->only('patient_id', 'case_id', 'module'),
        ]);
    }

    public function storeInvoice(string $tenant, Request $request): RedirectResponse
    {
        $data = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'case_id' => 'nullable|string|max:50',
            'module' => 'required|in:opd,ipd,pharmacy,pathology,radiology,general',
            'invoice_date' => 'required|date',
            'discount' => 'nullable|numeric|min:0',
            'tax' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.charge_id' => 'nullable|exists:charges,id',
            'items.*.description' => 'required|string|max:255',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
        ]);

        $invoice = DB::transaction(function () use ($data, $request) {
            $subtotal = collect($data['items'])->sum(
                fn ($item) => $item['quantity'] * $item['unit_price']
            );
            $discount = $data['discount'] ?? 0;
            $tax = $data['tax'] ?? 0;
            $total = max(0, $subtotal - $discount + $tax);

            $invoice = Invoice::create([
                'invoice_no' => Sequence::invoiceNo(TenantContext::id()),
                'patient_id' => $data['patient_id'],
                'case_id' => $data['case_id'] ?? null,
                'module' => $data['module'],
                'invoice_date' => $data['invoice_date'],
                'subtotal' => $subtotal,
                'discount' => $discount,
                'tax' => $tax,
                'total' => $total,
                'paid' => 0,
                'balance' => $total,
                'status' => $total > 0 ? 'unpaid' : 'paid',
                'notes' => $data['notes'] ?? null,
                'created_by' => $request->user()?->id,
            ]);

            foreach ($data['items'] as $item) {
                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'charge_id' => $item['charge_id'] ?? null,
                    'description' => $item['description'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'total' => $item['quantity'] * $item['unit_price'],
                ]);
            }

            return $invoice;
        });

        return redirect()->route('tenant.billing.invoices.show', [$tenant, $invoice])
            ->with('success', 'Invoice created.');
    }

    public function showInvoice(string $tenant, Invoice $invoice): Response
    {
        $invoice->load(['patient', 'items', 'payments']);

        return Inertia::render('Tenant/Billing/Invoices/Show', [
            'invoice' => $invoice,
        ]);
    }

    public function storePayment(string $tenant, Request $request, Invoice $invoice): RedirectResponse
    {
        $data = $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'method' => 'required|in:cash,card,upi,bank,cheque,other',
            'reference' => 'nullable|string|max:100',
            'paid_at' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        Payment::create([
            'invoice_id' => $invoice->id,
            'patient_id' => $invoice->patient_id,
            'receipt_no' => Sequence::receiptNo(TenantContext::id()),
            'amount' => $data['amount'],
            'method' => $data['method'],
            'reference' => $data['reference'] ?? null,
            'paid_at' => $data['paid_at'] ?? now(),
            'received_by' => $request->user()?->id,
            'notes' => $data['notes'] ?? null,
        ]);

        $this->recalculateInvoice($invoice);

        return redirect()->back()->with('success', 'Payment recorded.');
    }

    protected function recalculateInvoice(Invoice $invoice): void
    {
        $paid = (float) $invoice->payments()->sum('amount');
        $total = (float) $invoice->total;
        $balance = max(0, round($total - $paid, 2));

        $status = match (true) {
            $balance <= 0 && $paid > 0 => 'paid',
            $paid > 0 => 'partial',
            default => 'unpaid',
        };

        $invoice->update([
            'paid' => $paid,
            'balance' => $balance,
            'status' => $status,
        ]);
    }
}
