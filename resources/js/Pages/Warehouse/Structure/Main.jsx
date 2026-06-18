import React, { useEffect, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon, InformationCircleIcon, PackageIcon, PencilEdit01Icon, PlusSignIcon, PrinterIcon, SearchList02Icon, Tick02Icon, WarehouseFreeIcons } from '@hugeicons/core-free-icons';
import { cn, showErrors } from "../../../config/utils"
import { FormBuilder, Input, SecondaryButton } from "../../../Components/Form";
import Model, { DeleteConfirmationModel, ModelFooter } from "../../../Components/Models";
import { Link, useForm } from "@inertiajs/react";
import { AddButton, DeleteActionButton, LoadingSpinner, PageDescription, PageHeading, PageWraper } from "../../../Components/Helper";
import { route } from "ziggy-js";
import toast from "react-hot-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import PrintOptions from "../../../Components/PrintOptions";
import BasketLabel from "../../../Components/BasketLabel";

function reduceArchitecture(type = '', setterFn = () => {}, queryClient, queryKey){
    return useMutation({
        mutationFn: (id) => axios.post(route('warehouse.basket.remove', { type: type, id })),
        onSuccess: () => {
            toast.success(`${type.toUpperCase()} Removed`);
            setterFn(null)
            queryClient.invalidateQueries({ queryKey: [queryKey] });
        },
        onError: (err) => {
            const errors = err.response?.data?.errors;
            const firstError = errors ? Object.values(errors)[0][0] : "Something went wrong";
            toast.error(firstError);
        }
    })
}


function App({warehouses}) {
    const [showAddWarehouseModel, setShowAddWarehouseModel] = useState(false)
    const [selectedWarehouse, setSelectedWarehouse] = useState()
    const [editWarehouse, setEditWarehouse] = useState(false)

    return (
        <>
            <PageWraper>
                <div className="mb-5">
                    <PageHeading className={'flex justify-between items-center gap-2'}>
                        <div className="flex gap-2 items-center">
                            <a target="_blank" className="text-gray-400 hover:text-gray-600" href={'/storage/warehouse_layout_new.jpg'}>
                                <HugeiconsIcon size={18} icon={InformationCircleIcon}/>
                            </a>
                            Warehouses
                        </div>
                        <AddButton className={'bg-primary font-medium transition-all duration-200'} onClick={() => setShowAddWarehouseModel(true)}>Warehouse</AddButton>
                    </PageHeading>
                    <PageDescription>Add edit and manage all warehouses from here.</PageDescription>
                </div>
                <div>
                    <div className="flex items-center justify-between mb-5">
                        <div className="mb-5 w-full focus-within:border-green-600 flex items-center border-2 bg-[#c1decc] overflow-hidden rounded-xl border-[#c1decc]">
                            <div className="w-9 flex justify-center">
                                <HugeiconsIcon className=" text-green-800 h-full" icon={SearchList02Icon} />
                            </div>
                            <input type="text" className="focus:outline-0 grow pl-4 placeholder:text-[#5e5e5e] text-black text-sm bg-white py-2.5 rounded-lg" placeholder="Search for warehouse.." />
                        </div>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                        <WarehouseCards toggleEditing={setEditWarehouse} warehouses={warehouses} selectWarehouse={id => setSelectedWarehouse(id)} selectedWarehouse={selectedWarehouse}/>
                    </div>
                </div>
            </PageWraper>
            {
                showAddWarehouseModel &&
                <AddWarehouseModel hideModel={() => setShowAddWarehouseModel(false)}/>
            }
        </>
    )
}

const WarehouseCards = ({warehouses, selectWarehouse = () => {}, selectedWarehouse, toggleEditing = () => {}}) => {

    const [showPrintLabelModel, setShowPrintLabelModel] = useState(false)
    const [selectedWarehouseToPrint, setSelectedWarehouseToPrint] = useState(null)

    return warehouses.map(warehouse => <div key={'warehouse-' + warehouse.id } onClick={() => selectWarehouse(warehouse.id)} className={`bg-white rounded-xl p-3 border-2 mb-3 ${selectedWarehouse == warehouse.id ? 'border-green-800' : 'border-gray-300'}`}>
        <div className="flex flex-col items-start gap-2">
            <div className="flex gap-1 items-center">
                <div className="size-5 rounded bg-gray-600 flex items-center justify-center">
                    <HugeiconsIcon className="text-white" size={14} icon={PackageIcon} />
                </div>
                <h4 className="font-medium text-sm">{warehouse.name}</h4>
            </div>
            <p className="text-xs text-gray-400">{warehouse.description}</p>
            <div className="flex justify-between w-full border-y py-2 border-gray-200">
                <div className="text-left">
                    <h5>{warehouse.basket_count}</h5>
                    <p className="text-xs text-gray-400">Total Baskets</p>
                </div>
                <div className="text-right">
                    <h5>{warehouse.baskets_available_count}</h5>
                    <p className="text-xs text-gray-400">Available Baskets</p>
                </div>
            </div>
            <div>
            </div>
            <div className="flex gap-2">
                <Link href={route('warehouse.view', {id : warehouse.id})}>
                    <button onClick={() => toggleEditing(prev => !prev)} className="btn-gray flex items-center gap-2">
                        <HugeiconsIcon size={14} className="text-green-500" icon={PencilEdit01Icon} />
                        Edit
                    </button>
                </Link>
                <button className="btn-gray flex items-center gap-2" onClick={() => {
                    setShowPrintLabelModel(true)
                    setSelectedWarehouseToPrint(warehouse.id)
                }}>
                    <HugeiconsIcon size={14} className="text-green-500" icon={PrinterIcon} />
                    Print
                </button>
            </div>
        </div>
        {showPrintLabelModel && (
            <PrintOptions 
                hideModel={() => setShowPrintLabelModel(false)} 
                warehouseId={selectedWarehouseToPrint} 
            />
        )}

    </div>)
}

const AddWarehouseModel = ({hideModel = () => {}}) => {
    const {post, processing, data, setData} = useForm({
        name : "",
        description : ""
    })

    function submitForm(e){
        e.preventDefault()
        if(processing) return;

        post(route('warehouse.store'), {
            onSuccess : () => {
                hideModel()
                toast.success("New warehouse added successfully")
            },
            onError : (err) => {
                console.log(err);
                showErrors(err)
            }
        })
    }

    return <Model title="Add new warehouse" hideModel={hideModel}>
        <FormBuilder builder={[
            {
                tag : "input",
                name : "name",
                label : "Name",
                id : "warehouseName",
                value : data.name,
                onChange : (e) => setData("name", e.target.value)
            },
            {
                tag : "textarea",
                name : "description",
                label : "Description",
                id : "warehouseDescription",
                value : data.description,
                onChange : (e) => setData("description", e.target.value)
            },
        ]}/>
        <ModelFooter onCancel={hideModel} confirmChildren={processing ? <>
            <LoadingSpinner className={'size-4 border-white border-t-white/20'}/>
        </> : 'Confirm'} onConfirm={submitForm}/>
    </Model>
}

export default App