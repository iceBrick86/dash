<?php

namespace App\Traits;

use Illuminate\Http\Request;

trait FileUploadTrait
{
    public function uploadFile(Request $request, string $fileName, string $prefix = "uploads_", $path = "uploads") : ?string
    {
        if($request->hasFile($fileName)){
            $file = $request->file($fileName);
            $newName = uniqid($prefix) . '.' . $file->extension();
            $file->storeAs($path, $newName, 'public');
            return $newName;
        }
        return null;
    }
}
