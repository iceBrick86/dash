<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Jobs\NotifyOthers;
use App\Models\User;
use App\Models\Warehouse\Dependency;
use App\Models\Warehouse\MaterialTest;
use App\Models\Warehouse\MaterialTestJob;
use App\Models\Warehouse\MaterialTestResult;
use App\Models\Warehouse\StockItem;
use App\Models\Warehouse\StockMovementTask;
use App\Services\AlertManager;
use App\Traits\DataTableTrait;
use App\Traits\FileUploadTrait;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class QualityTestController extends Controller
{
    use DataTableTrait, FileUploadTrait;

    public function test(){
        return inertia('Warehouse/Test/Main');
    }

    public function testTable(Request $request){
        return response()->json($this->tableSearch(StockItem::class, [], ['status' => 5], ['itemStatus']));
    }

    public function batchWithStatusTest($id){
        $batch = StockItem::with([
                'order:id,material_id',
                'order.material',
                'order.material.tests'
            ])
            ->findOrFail($id);

        $job = MaterialTestJob::selectRaw('id,status')->where('stock_item_id', $id)->latest()->first();

        return inertia('Warehouse/Test/View', [
            'batch' => $batch,
            'job' => $job
        ]);
    }

    public function newTestJobs(Request $request){
        return response()->json($this->fetchTableData(MaterialTestJob::class, ['batch'], [], ['status' => 1]));
    }

    public function testResult($testId, $batchId){
        $result = MaterialTestResult::where(['material_test_id' => $testId, 'stock_item_id' => $batchId])->first();

        return $result ?? [];
    }

    public function getJobTests(Request $request){

        $batchId = $request->batch_id;

        return response()->json(
            MaterialTest::with([
                'qtyMeasurment',
                'vender:id,first_name,last_name,email,phone,type',
                'results' => function ($q) use($batchId){
                    $q->selectRaw('id,material_test_id,stock_item_id,test_result',)->where(['stock_item_id' => $batchId])->latest();
                }
            ])->where(['material_id' => $request->material_id])->orderBy('id', 'desc')->paginate(10)->withQueryString()
        );
    }

    public function testJobCompleted(Request $request){
        $request->validate([
            "job_id" => "required"
        ]);

        $job = MaterialTestJob::with(['batch', 'batch.order'])->findOrFail($request->job_id);

        throw_if($job->status != 1, ValidationException::withMessages(["job" => "Job is already completed"]));

        $batch = $job->batch;

        $totalRequiredCount = MaterialTest::where('material_id', $batch->order->material_id)->count();

        $results = MaterialTestResult::where('stock_item_id', $batch->id)
            ->select('test_result', 'material_test_id')
            ->get();

        $uniqueTestsCompleted = $results->unique('material_test_id')->count();
        $hasFailures = $results->contains('test_result', 'Fail');

        if ($uniqueTestsCompleted < $totalRequiredCount) {
            throw ValidationException::withMessages([
                "test" => "Incomplete: Only {$uniqueTestsCompleted} of {$totalRequiredCount} tests submitted."
            ]);
        }

        if ($hasFailures) {
            $statusLabel = "Test Fail";
            $message = "Job completed, but the batch failed testing.";

            NotifyOthers::dispatch('batch.failed', $batch, config('constants.ROLES.RM_PICKER'), ['title' => "Testing failed | {$batch->order->order_form_number} ", 'message' => "Order {$batch->order->stock_name} - {$batch->stock_item_name} {$batch->qty} unit(s) testing failed. Perform necessary actions."]);
        } else {
            $statusLabel = "Test Pass";
            $message = "All tests passed. Job marked as completed.";

            
        }

        $statusId = Dependency::where([
            "type" => "label",
            "value" => $statusLabel
        ])->firstOrFail()->id;

        $job->update(['status' => 2]);
        $batch->update(['status' => $statusId]);

        return redirect()->back()->with("success", $message);
    }

    public function submitTestResults(Request $request){

        $EXTERNAL_TEST = "External Test";
        $INTERNAL_TEST = "Internal Test";
        $DOCUMENT_TEST = "Document Test";
        $VISUAL_TEST = "Visual Test";

        $request->validate([
            'batch_id'          => "required",
            'test_id'           => "required|exists:material_tests,id",
            'remark'            => "required|string|min:5",
            "test_value"        => "required_if:test_type,$INTERNAL_TEST,$EXTERNAL_TEST",
            "test_result"       => "required_if:test_type,$VISUAL_TEST,$DOCUMENT_TEST"
        ]);

        $test = MaterialTest::findOrFail($request->test_id);
        
        //upload attachments
        $attachments = [];
        $requiredAttachments = explode(",", $test->attachments);
        $keysString = implode(',', $requiredAttachments);
        
        if($test->test_type !== $VISUAL_TEST){
            // dd($request->all());
            $request->validate([
                "attachments" => "required|array|required_array_keys:{$keysString}",
                "attachments.*" => 'file|mimes:pdf,jpeg,jpg,png,docx|max:2048'
            ], [
                'attachments.required_array_keys' => "Missing required files: {$keysString}",
                'attachments.*.file' => "The attachment must be a vlid file"
            ]);

            foreach ($requiredAttachments as $key) {
                $attachments[$key] = $this->uploadFile($request, "attachments.$key", path: "uploads/materials/test");
            }
        }

        $job = MaterialTestJob::where('stock_item_id', $request->batch_id)->latest()->firstOrFail();

        $data = [
            "material_test_id"      => $test->id,
            "stock_item_id"         => $request->batch_id,
            "material_test_job_id"  => $job->id,
            "remark"                => $request->remark,
            "test_value"            => $request->test_value,
        ];

        if($test->test_type != $VISUAL_TEST){
            $data["attachments"] = $attachments;
            $data["test_result"] = ($request->test_value >= $test->min_value && $request->test_value <= $test->max_value) ? "Pass" : "Fail";
        }else{
            $data["test_result"] = $request->test_result;
        }

        MaterialTestResult::updateOrCreate(["id" => $request->result_id], $data);

        return redirect()->back()->with([
            "success" => "Test result submitted"
        ]);
    }

    public function initiateBatchMovement($batch){
        $targetBasket = $batch->order->material->baskets()
            ->where('available', true)
            ->first();

        if ($targetBasket) {
            $task = StockMovementTask::create([
                'stock_item_id' => $batch->id,
                'to_basket_id' => $targetBasket->id,
                'type' => 'putaway',
                'status' => 1,
            ]);

            NotifyOthers::dispatch(
                'task.putaway.new',
                $task,
                config('constants.RM_PICKER_SLUG'),
                [
                    'title' => 'New Putaway Task',
                    'message' => "Batch {$batch->stock_item_name} passed QC. Move to Lane {$targetBasket->lane}, Bay {$targetBasket->bay}."
                ]
            );
        }
    }
}
