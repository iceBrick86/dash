import React, { useEffect, useState, createContext, useContext } from 'react'
import { BackButton, DeleteActionButton, LoadingSpinner, PageDescription, PageHeading, PageWraper } from '../../../Components/Helper'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from '@inertiajs/react'
import { route } from 'ziggy-js'
import { Checkbox, Input, SecondaryButton } from '../../../Components/Form'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import toast from 'react-hot-toast'
import axios from 'axios'
import { responseHandler } from '../../../config/utils'

const WarehouseContext = createContext();
const useWarehouse = () => useContext(WarehouseContext);

const Warehouse = ({ warehouse }) => {
    const [editing, setEditing] = useState(false)
    const [selectedPath, setSelectedPath] = useState({ lane: null, bay: null, level: null })

    const value = { warehouseId: warehouse?.id, editing, selectedPath, setSelectedPath };

    return (
        <WarehouseContext.Provider value={value}>
            <PageWraper>
                <BackButton href={route('warehouse')}/>
                <div className='my-5'>
                    <PageHeading>Warehouse | <span className='text-primary'>{warehouse?.name}</span></PageHeading>
                    <PageDescription>Veiw and modify the warehouse layout here.</PageDescription>
                </div>
                <div className="my-3">
                    <div className="flex gap-2">Editing : <Checkbox checked={editing} onChange={() => setEditing(!editing)} /></div>
                </div>
                <div className='container grid grid-cols-9'>
                    <WarehouseInnerStructure />
                </div>
            </PageWraper>
        </WarehouseContext.Provider>
    )
}

const WarehouseInnerStructure = () => {
    const { warehouseId, selectedPath, setSelectedPath, editing } = useWarehouse();

    const { data: warehouseLanes = [] } = useQuery({
        queryKey: ['selected-warehouse-lanes', warehouseId],
        queryFn: () => axios.get(route('warehouse.get.lanes', { warehouseId })).then(res => res.data || []),
        enabled: !!warehouseId,
    })

    return (
        <div className='col-span-9'>
            <div className="grid grid-cols-5 gap-2">
                <div className="col-span-1 py-5">
                    <Lanes lanesArray={warehouseLanes} onSelect={id => setSelectedPath({ lane: id, bay: null, level: null })} />
                </div>

                {selectedPath.lane && (
                    <div className="col-span-1 py-5">
                        <Bays onSelect={id => setSelectedPath(prev => ({ ...prev, bay: id, level: null }))} />
                    </div>
                )}

                {selectedPath.bay && (
                    <div className="col-span-1 py-5">
                        <Levels onSelect={id => setSelectedPath(prev => ({ ...prev, level: id }))} />
                    </div>
                )}

                {selectedPath.level && (
                    <div className="col-span-2 py-5">
                        <Baskets />
                    </div>
                )}
            </div>
        </div>
    )
}

// --- SUB COMPONENTS ---

const Lanes = ({ lanesArray, onSelect }) => {
    const { warehouseId, editing, selectedPath } = useWarehouse();
    const queryClient = useQueryClient();
    const { data, setData, post, processing } = useForm({ "warehouse_id": warehouseId, "lane_count": 1 });

    const { mutate: deleteLane } = useReduceArchitecture('lane', null, 'selected-warehouse-lanes', { warehouse_id: warehouseId });

    return (
        <>
            <AddWarehouseStructureForm inputData={data.lane_count} inputLabel={'Lane'} setData={val => setData("lane_count", val)} onConfirm={() => post(route('warehouse.edit.newLane'), responseHandler(() => { }, 'selected-warehouse-lanes', queryClient))} processing={processing} />
            <DependentCard dataArray={lanesArray} dataParser={val => String.fromCharCode(64 + val)} activeCard={selectedPath.lane} onSelect={onSelect} isEditing={editing} onDelete={deleteLane} />
        </>
    )
}

const Bays = ({ onSelect }) => {
    const { warehouseId, selectedPath, editing } = useWarehouse();
    const queryClient = useQueryClient();
    const { data: bays = [] } = useQuery({
        queryKey: ['selected-lane-bays', warehouseId, selectedPath.lane],
        queryFn: () => axios.get(route('warehouse.get.bays', { warehouseId, laneId: selectedPath.lane })).then(res => res.data),
        enabled: !!selectedPath.lane
    })

    const { data, setData, processing, post } = useForm({ warehouse_id: warehouseId, lane: selectedPath.lane, bay_count: 1 });
    const { mutate: deleteBay } = useReduceArchitecture('bay', null, 'selected-lane-bays', { warehouse_id: warehouseId, lane: selectedPath.lane });

    return (
        <>
            <AddWarehouseStructureForm inputData={data.bay_count} inputLabel={"Bay"} setData={val => setData("bay_count", val)} onConfirm={() => post(route('warehouse.edit.newBay'), responseHandler(() => { }, 'selected-lane-bays', queryClient))} processing={processing} />
            <DependentCard dataArray={bays} dataParser={val => val} onSelect={onSelect} activeCard={selectedPath.bay} isEditing={editing} onDelete={deleteBay} />
        </>
    )
}

const Levels = ({ onSelect }) => {
    const { warehouseId, selectedPath, editing } = useWarehouse();
    const queryClient = useQueryClient();
    const { data: levels = [] } = useQuery({
        queryKey: ['selected-bay-levels', warehouseId, selectedPath.lane, selectedPath.bay],
        queryFn: () => axios.get(route('warehouse.get.levels', { warehouseId, laneId: selectedPath.lane, bayId: selectedPath.bay })).then(res => res.data),
        enabled: !!selectedPath.bay
    })

    const { data, setData, processing, post } = useForm({ warehouse_id: warehouseId, lane: selectedPath.lane, bay: selectedPath.bay, level_count: 1 });
    const { mutate: deleteLevel } = useReduceArchitecture('level', null, 'selected-bay-levels', { warehouse_id: warehouseId, lane: selectedPath.lane, bay: selectedPath.bay });

    return (
        <>
            <AddWarehouseStructureForm inputData={data.level_count} inputLabel={'Level'} setData={val => setData("level_count", val)} onConfirm={() => post(route('warehouse.edit.newLevel'), responseHandler(() => { }, 'selected-bay-levels', queryClient))} processing={processing} />
            <DependentCard dataArray={levels} dataParser={val => val} onSelect={onSelect} activeCard={selectedPath.level} isEditing={editing} onDelete={deleteLevel} />
        </>
    )
}

const Baskets = () => {
    const { warehouseId, selectedPath, editing } = useWarehouse();
    const queryClient = useQueryClient();
    const [basketToDelete, setBasketToDelete] = useState(null);

    const { data: baskets = [] } = useQuery({
        queryKey: ['select-level-baskets', warehouseId, selectedPath.lane, selectedPath.bay, selectedPath.level],
        queryFn: () => axios.get(route('warehouse.get.baskets', { warehouseId, laneId: selectedPath.lane, bayId: selectedPath.bay, levelId: selectedPath.level })).then(res => res.data),
        enabled: !!selectedPath.level
    })

    const { data, setData, post, processing } = useForm({ warehouse_id: warehouseId, basket_count: 1 });
    const { mutate: deleteBasket, isPending } = useReduceArchitecture('basket', setBasketToDelete, 'select-level-baskets', { warehouse_id: warehouseId });

    return (
        <>
            <AddWarehouseStructureForm inputData={data.basket_count} inputLabel={'Qty'} setData={val => setData("basket_count", val)} onConfirm={() => post(route('warehouse.edit.newBasket'), { ...data, ...selectedPath }, responseHandler(() => { }, 'select-level-baskets', queryClient))} processing={processing} />
            <div className="grid grid-cols-2 gap-4 mt-4">
                {baskets.map(basket => (
                    <div key={'basket_' + basket.id} className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                {editing && <DeleteActionButton onClick={() => setBasketToDelete(basket.id)} />}
                                <p className="text-xs text-gray-500">Basket {basket.basket}</p>
                            </div>
                            <p className={`text-xs px-3 py-0.5 rounded ${basket.available ? 'text-green-500 bg-green-100' : 'text-red-500 bg-red-100'}`}>
                                {basket.available ? 'Available' : 'Assigned'}
                            </p>
                        </div>
                        <div className="grid grid-cols-5 my-2">
                            <div className="border border-gray-300 h-11 p-2"><div className="size-full bg-red-400"></div></div>
                            <div className="border border-gray-300 h-11 p-2 text-center font-semibold text-xl">{basket.lane}</div>
                            <div className="border border-gray-300 h-11 p-2 text-center font-semibold text-xl">{basket.bay}</div>
                            <div className="border border-gray-300 h-11 p-2 text-center font-semibold text-xl">{basket.level}</div>
                            <div className="border border-gray-300 h-11 p-2 text-center font-semibold text-xl">{basket.basket}</div>
                        </div>
                    </div>
                ))}
            </div>
            {/* Basket Delete Confirmation Model would go here */}
        </>
    )
}

// --- SHARED UI ---

const DependentCard = ({ dataArray = [], dataParser, onSelect, activeCard, isEditing, onDelete }) => (
    <>
        {dataArray.map((item, idx) => (
            <div key={idx} onClick={() => onSelect(item)} className={`flex items-center justify-between border-b-2 border-gray-200 px-4 py-2 ${activeCard == item ? 'bg-gray-50' : 'hover:bg-gray-50 bg-white'} cursor-pointer`}>
                <p className="texts-sm font-semibold">{dataParser(item)}</p>
                <div className='flex gap-2 items-center'>
                    {isEditing && <DeleteActionButton onClick={(e) => { e.stopPropagation(); onDelete(item); }} />}
                    <HugeiconsIcon size={16} className="text-gray-400" icon={ArrowRight01Icon} />
                </div>
            </div>
        ))}
    </>
)

const AddWarehouseStructureForm = ({ inputData, inputLabel, setData, onConfirm = () => {}, processing }) => {
    const { editing } = useWarehouse();
    const addStructure = () => {
        if(!editing){
            toast.error('Enable edit mode!')
            return
        }
        onConfirm()
    }

    return <div className="flex items-center justify-between border-b-2 border-gray-200 bg-white px-4 py-2 hover:bg-gray-50 cursor-pointer">
        <Input id={inputLabel} className={'w-[50%] m-0'} label={inputLabel} type="number" value={inputData} onChange={e => setData(e.target.value)} />
        <SecondaryButton onClick={addStructure}>
            {processing ? <LoadingSpinner className={'size-5'} /> : <HugeiconsIcon size={16} icon={Tick02Icon} />}
        </SecondaryButton>
    </div>
}

// --- HOOKS ---
function useReduceArchitecture(type, setterFn, queryKey, dataContext) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => axios.post(route('warehouse.basket.remove', { type, id }), { ...dataContext }),
        onSuccess: () => {
            toast.success(`${type.toUpperCase()} Removed`);
            if (setterFn) setterFn(null);
            queryClient.invalidateQueries({ queryKey: [queryKey], exact: false });
        },
        onError: (err) => {
            const errorMsg = err.response?.data?.errors?.architecture || "Something went wrong";
            toast.error(errorMsg);
        }
    });
}

export default Warehouse;
