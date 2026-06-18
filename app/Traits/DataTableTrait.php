<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;

trait DataTableTrait
{
    public function fetchTableData(
        string $modelClass,
        array $relations = [],
        array $searchColumns = [],
        array $filters = [],
        array $selectableColumns = ['*'],
        int $defaultPerPage = 10
    ) {
        $query = $modelClass::query()->with($relations);

        foreach ($filters as $column => $value) {
            if (!is_null($value)) {
                $query->where($column, $value);
            }
        }

        if (request()->filled('search')) {
            $search = request('search');
            $query->where(function (Builder $subQuery) use ($searchColumns, $search) {
                foreach ($searchColumns as $column) {
                    $subQuery->orWhere($column, 'LIKE', "%{$search}%");
                }
            });
        }

        $sortBy = request('sort_by', 'id');
        $sortOrder = request('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        return $query->paginate(request('per_page', $defaultPerPage))->withQueryString();
    }



    public function tableSearch(string $model, array $searchableFields, array $conditions = [], array $with = [], array $orderByColumns = [], array $withoutGlobalScopes = []){
        $request = request();

        $search = $request->search ?? null;
        $rowsPerPage = $request->rowsPerPage ?? 10;

        $orderBy = $request->orderBy ?? ['id', 'desc'];
        $orderColumn = $orderBy[0] ?? 'id';
        $orderDirection = $orderBy[1] ?? 'desc';

        /** @var Builder $query */
        $query = $model::query();

        if (!empty($with)) {
            $query->with($with);
        }

        foreach ($conditions as $key => $condition) {
            if (is_array($condition) && count($condition) === 3) {
                $field = $condition[0];
                $operator = $condition[1];
                $value = $condition[2];
            } else {
                $field = $key;
                $operator = '=';
                $value = $condition;
            }

            if ($value !== null && $value !== "") {
                if (str_contains($field, '.')) {
                    $relations = explode('.', $field);
                    $column = array_pop($relations);
                    $relation = implode('.', $relations);
                    $query->whereHas($relation, function ($q) use ($column, $operator, $value) {
                        $q->where($column, $operator, $value);
                    });
                } else {
                    $query->where($field, $operator, $value);
                }
            }
        }

        if ($search && count($searchableFields) > 0) {
            $query->where(function ($q) use ($searchableFields, $search) {
                foreach ($searchableFields as $field) {
                    if (str_contains($field, '.')) {
                        $relations = explode('.', $field);
                        $column = array_pop($relations);
                        $relation = implode('.', $relations);
                        $q->orWhereHas($relation, function ($qr) use ($column, $search) {
                            $qr->where($column, 'like', "%$search%");
                        });
                    } else {
                        $q->orWhere($field, 'like', "%$search%");
                    }
                }
            });
        }

        if($orderByColumns){
            foreach($orderByColumns as $column => $order){
                $query->orderBy($column, $order ?? "desc");
            }
        }

        if (str_contains($orderColumn, '.')) {
            // 'order.id' -> $relation = 'order', $column = 'id'
            [$relation, $column] = explode('.', $orderColumn);

            // Get table names dynamically to avoid naming collisions
            $relatedModel = $query->getRelation($relation)->getRelated();
            $relatedTable = $relatedModel->getTable();
            $parentTable = $query->getModel()->getTable();
            
            $foreignKey = $query->getRelation($relation)->getForeignKeyName();
            $ownerKey = $relatedModel->getKeyName();

            $query->leftJoin($relatedTable, "{$parentTable}.{$foreignKey}", "=", "{$relatedTable}.{$ownerKey}")
                ->select("{$parentTable}.*") // Ensure we don't overwrite main model IDs
                ->orderBy("{$relatedTable}.{$column}", $orderDirection);
        } else {
            $query->orderBy($orderColumn, $orderDirection);
        }

        if($withoutGlobalScopes){
            $query->withoutGlobalScopes($withoutGlobalScopes);
        }

        // handles the count and the fetch in one go here
        return $query->paginate($rowsPerPage)->withQueryString();
    }

    public function trimSearchField($search){
        // $searchTrimmed = $search;

        // $appendedPrefixes = ["STB", "BCH", ];
        // if(in_array(substr($search, 0, 3), $appendedPrefixes)){
        //     $searchTrimmed =  (int)substr($search, 3);
        // }
        // return $searchTrimmed;

        $prefixes = ["STB", "BCH", env('PACKAGE_UNIT_PREFIX', 'PKG')];

        $cleanId = preg_replace('/[^0-9]/', '', str_replace($prefixes, '', $search));
        
        return (int)$cleanId;

    }
}
