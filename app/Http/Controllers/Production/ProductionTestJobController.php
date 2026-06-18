<?php

namespace App\Http\Controllers\Production;

use App\Http\Controllers\Controller;
use App\Models\Production\ProductionBatch;
use App\Models\Production\ProductionTestJob;
use App\Models\Production\RecipeTest;
use App\Models\Production\RecipeTestResult;
use App\Traits\DataTableTrait;
use App\Traits\FileUploadTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProductionTestJobController extends Controller
{
    use DataTableTrait, FileUploadTrait;

    public function index(){
        return inertia('Production/Test/Main');
    }

    public function getProductionTests(){
        return $this->tableSearch(ProductionTestJob::class, ['production.id'], [], ['production:id']);
    }

    public function viewProductionTest($jobId){
        $job = ProductionTestJob::with(['production.order'])->findOrFail($jobId);

        return inertia('Production/Test/View', ['testJob' => $job]);
    }

    public function getTests(Request $request){
        return $this->tableSearch(RecipeTest::class, ['test_type', 'test_name'], ['recipe_id' => $request->recipe_id], ['results']);
    }

    public function getTestResult(Request $request){
        $request->validate([
            'testId' => "required|exists:recipe_tests,id",
            'productionId' => "required|exists:production_lots,id",
            'jobId' => "required|exists:production_test_jobs,id"
        ]);

        $result = RecipeTestResult::where([
            'production_test_job_id' => $request->jobId,
            'recipe_test_id' => $request->testId,
            'production_lot_id' => $request->productionId
        ])->first();

        return response()->json($result);
    }

    public function submitTestResult(Request $request){
        $EXTERNAL_TEST = "External Test";
        $INTERNAL_TEST = "Internal Test";
        $DOCUMENT_TEST = "Document Test";
        $VISUAL_TEST = "Visual Test";

        $request->validate([
            'production_lot_id' => "required|exists:production_lots,id",
            'test_id'           => "required|exists:recipe_tests,id",
            'test_type'         => "required",
            'remark'            => "required|string|min:5",
            "test_value"        => "required_if:test_type,$INTERNAL_TEST,$EXTERNAL_TEST",
            "test_result"       => "required_if:test_type,$VISUAL_TEST,$DOCUMENT_TEST"
        ]);

        try {
            $test = RecipeTest::findOrFail($request->test_id);
        
            $attachments = [];
            $rawAttachments = $test->attachments; 
            if (is_string($rawAttachments) && str_starts_with($rawAttachments, '[')) {
                $requiredAttachments = json_decode($rawAttachments, true);
            } else {
                $requiredAttachments = explode(",", $rawAttachments);
            }
            
            // Trim spaces to be safe
            $requiredAttachments = array_map('trim', $requiredAttachments);
            $keysString = implode(',', $requiredAttachments);

            if($test->test_type !== $VISUAL_TEST){
                $request->validate([
                    "attachments" => "required|array|required_array_keys:{$keysString}",
                    "attachments.*" => 'file|mimes:pdf,jpeg,jpg,png|max:2048'
                ], [
                    'attachments.required_array_keys' => "Missing required files: {$keysString}",
                    'attachments.*.file' => "The attachment must be a vlid file"
                ]);

                foreach ($requiredAttachments as $key) {
                    $attachments[$key] = $this->uploadFile($request, "attachments.$key", path : "uploads/production/test");
                }
            }

            $job = ProductionTestJob::where('production_lot_id', $request->production_lot_id)->latest()->firstOrFail();

            $data = [
                "recipe_test_id"            => $test->id,
                "production_lot_id"         => $request->production_lot_id,
                "production_test_job_id"    => $job->id,
                "remark"                    => $request->remark,
                "attachments"               => $attachments,
                "test_value"                => $request->test_value,
            ];

            if (in_array($test->test_type, [$INTERNAL_TEST, $EXTERNAL_TEST])) {
                $data["test_result"] = ($request->test_value >= $test->min_value && $request->test_value <= $test->max_value) ? "Pass" : "Fail";
            } else {
                $data["test_result"] = $request->test_result;
            }

            RecipeTestResult::updateOrCreate(["id" => $request->result_id], $data);

            return back()->with([
                "success" => "Test result submitted"
            ]);
        } catch (\Exception $e) {
            return back()->withErrors([
                "error" => $e->getMessage()
            ]);
        } 
    }

    public function testCompleted(Request $request){
        $request->validate([
            "job_id" => "required"
        ]);

        $job = ProductionTestJob::with(['production.order'])->findOrFail($request->job_id);

        if($job->status != 1){
            throw ValidationException::withMessages([
                "job" => "Job is already completed"
            ]);
        }

        $production = $job->production;

        $totalRequiredCount = RecipeTest::where('recipe_id', $production->order->recipe_id)->count();

        $results = RecipeTestResult::where('production_lot_id', $production->id)
            ->select('test_result', 'recipe_test_id')
            ->get();

        $uniqueTestsCompleted = $results->unique('recipe_test_id')->count();
        $hasFailures = $results->contains('test_result', 'Fail');

        if ($uniqueTestsCompleted < $totalRequiredCount) {
            throw ValidationException::withMessages([
                "test" => "Incomplete: Only {$uniqueTestsCompleted} of {$totalRequiredCount} tests submitted."
            ]);
        }

        if ($hasFailures) {
            $statusLabel = "Test Fail";
            $message = "Job completed, but the batch failed testing.";
        } else {
            $statusLabel = "Test Pass";
            $message = "All tests passed. Job marked as completed.";
        }

        try {
            DB::transaction(function() use($job, $production, $statusLabel){
                $job->update(['status' => 2]);

                ProductionBatch::where('production_lot_id', $production->id)->update([
                    'status' => $statusLabel === "Test Fail" ? 3 : 2
                ]);

                $production->update(['status' => $statusLabel === "Test Fail" ? 6 : 5]);
            });

            return back()->with("success", $message);
        } catch (\Exception $e) {
            return back()->withErrors([
                "error" => $e->getMessage()
            ]);
        }
    }
}
