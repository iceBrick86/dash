<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\Warehouse\CustomField;
use App\Models\Warehouse\Vender;
use App\Traits\DataTableTrait;
use App\Traits\FieldManagerTrait;
use App\Traits\FileUploadTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class VenderController extends Controller
{
    use FieldManagerTrait, DataTableTrait, FileUploadTrait;

    public function vender(){
        $customFields = CustomField::where('module', 'warehouse_vender_form')
            ->where('status', true)
            ->orderBy('id', 'asc')
            ->get();

        return inertia('Warehouse/Vender/Main', [
            'customFields' => $customFields
        ]);
    }

    public function venderView($id){
        $certificateFields = CustomField::where('module', 'warehouse_vender_form')->where('status', true)->where('sub_module', 'certificates')->orderBy('id', 'desc')->get();
        $contactFields = CustomField::where('module', 'warehouse_vender_form')->where('status', true)->where('sub_module', 'contact_information')->orderBy('id', 'desc')->get();
        $infoFields = CustomField::where('module', 'warehouse_vender_form')->where('status', true)->where('sub_module', 'personal_details')->orderBy('id', 'desc')->get();

        $vender = Vender::find($id);

        return inertia('Warehouse/Vender/View', [
            "vender" => $vender,
            'fields' => [
                'certificates' => $certificateFields,
                'contact' => $contactFields,
                'info' => $infoFields
            ]
        ]);
    }

    public function store(Request $request){

        // dd($request->all());

        $request->validate([
            "first_name" => "required|min:3",
            "last_name" => "required|min:3",
            "type" => "required",
            "email" => "required",
            "phone" => "required"
        ]);

        $photo = null;

        if($request->file('photo')){
            $photo = $this->uploadFile($request, "photo");
        }

        $newEntry = Vender::updateOrCreate([
            "id" => $request->id,
        ], [
            "first_name" => $request->first_name,
            "last_name" => $request->last_name,
            "type" => $request->type,
            "email" => $request->email,
            "phone" => $request->phone,
            "profile" => $photo
        ]);

        $this->storeCustomFields($newEntry, $request->all(), Vender::class);

        return redirect()->back()->with([
            'success' => 'New vender added successfully'
        ]);
    }

    public function updateCertificates(Request $request){
        $request->validate([
            "id" => "required|exists:venders",
        ]);

        $this->storeCustomFields($request->id, $request->all(), Vender::class);

        return redirect()->back()->with([
            'success' => 'Certificate Updated successfully'
        ]);
    }

    public function toggleVenderStatus(Request $request){
        $request->validate([
            "ids" => "required|array"
        ]);

        $allVenders = Vender::withoutGlobalScope('active')->whereIn('id', $request->ids)->get();
        DB::transaction(function() use($allVenders){
            foreach ($allVenders as $vender) {
                $vender->status = !$vender->status;
                $vender->save();
            }
        });

        return response()->json([
            "success" => "Vender status updated"
        ]);
    }

    public function getVenders(){
        return $this->tableSearch(Vender::class, ['first_name', 'last_name', 'email', 'phone'], orderByColumns: ['status' => 'desc'], withoutGlobalScopes : ["active"]);
    }

    public function selectVenders(Request $request){
        $vender = Vender::query();

        if($request->status){
            $vender = $vender->where('status', $request->status);
        }

        if($request->type){
            $vender = $vender->where('type', $request->type);
        }

        $vender = $vender->get();

        return response()->json($vender);
    }
}
