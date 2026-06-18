<?php

namespace App\Traits;

use App\Models\Warehouse\CustomField;
use App\Models\Warehouse\FieldManager;


/**
 * @method string|null uploadFile(\Illuminate\Http\Request $request, string $fileName, string $prefix)
*/

trait FieldManagerTrait
{
    public function storeCustomFields($entity, array $data, string $module){
        $availableFields = CustomField::where('module', $module)->get();

        foreach($data as $key => $value){
            if(str_starts_with($key, 'custom_')){
                $fieldName = str_replace('cusomt_', '', $key);

                $fieldDefinition = $availableFields->firstWhere('name', $fieldName);

                if ($fieldDefinition) {

                    $finalValue = $value;

                    if($fieldDefinition->type === "file" && request()->hasFile($key)){
                        if (method_exists($this, 'uploadFile')) {
                            $finalValue = $this->uploadFile(request(), $key, "custom_{$module}_");
                        } else {
                            throw new \Exception("FileUploadTrait must be used alongside FieldManagerTrait to handle files.");
                        }
                    }else if(is_array($value)){
                        $finalValue = json_encode($value);
                    }

                    FieldManager::updateOrCreate(
                        [
                            'custom_field_id' => $fieldDefinition->id,
                            'entity_id' => $entity->id,
                        ],
                        [
                            'field_value' => $finalValue
                        ]
                    );
                }
            }
        }
    }
}
