import React, { useRef, useState } from 'react'
import { ActionButtons, ActionButtonWrapper, AddButton, DeleteActionButton, DependentSelectBox, LoadingSpinner, LockActionButton, PageDescription, PageHeading, StepForm, ViewActionButton } from '../../../Components/Helper'
import { Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import Model, { ConfirmationModel, ModelFooter } from '../../../Components/Models'
import RenderCustomFields from '../../../Components/CustomField'
import { ConfirmButton, FormBuilder, Input, SecondaryButton, Select, Textarea } from '../../../Components/Form'
import { Link, useForm } from '@inertiajs/react'
import WarehouseMap from '../../../Components/WarehouseMap'
import axios from 'axios'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { handleMutationError, responseHandler, showErrors } from '../../../config/utils'
import { ActiveStatus, DisabledStatus } from '../../../Components/Status'
import { HugeiconsIcon } from '@hugeicons/react'
import { UnavailableIcon } from '@hugeicons/core-free-icons'
import MaterialTests from './MaterialTests'
import MaterialDiscounts from './MaterialDiscounts'

const Main = ({customFields}) => {
    const [showAddMaterialModel, setShowAddMaterialModel] = useState(false)
    const [selectedMaterial, setSelectedMaterial] = useState({})

    return (
        <div className='col-span-12 flex items-center justify-center'>
            <div className="w-[95%] lg:w-[80%]">
                <div className="flex items-center justify-between">
                    <div>
                        <PageHeading>Materials</PageHeading>
                        <PageDescription>Manage raw materials and storage.</PageDescription>
                    </div>
                </div>
                <div className="flex items-center justify-between my-3">
                    <div className='flex'>

                    </div>
                    <div className="flex gap-3">
                        <AddButton onClick={() => setShowAddMaterialModel(true)}>Add Material</AddButton>
                    </div>
                </div>
                <Table
                    name='warehouse-raw-materials'
                    url={route('warehouse.material.get')}
                    columns={[
                        {label : "Material"},
                        {label : "Vender"},
                        {label : "Group Code"},
                        {label : "SKU"},
                        {label : "Threshold Unit"},
                        {label : "Status"},
                        {label : "Locked"},
                        {label : "Action"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.name}</td>
                        <td>{row.vender?.first_name} {row.vender?.last_name}</td>
                        <td>{row.group_code}</td>
                        <td>{row.id}</td>
                        <td>{row.threshold_unit}</td>
                        <td>{
                            row.status === 1 ?
                            <ActiveStatus />
                            : <DisabledStatus />
                        }
                        </td>
                        <td>{row.locked ? "Yes" : "No"}</td>
                        <td>
                            <ActionButtons>
                                {
                                    row.status == 1 ? 
                                        <ActionButtonWrapper onClick={() => setSelectedMaterial({id : row.id, status : 'disable'})} className='bg-gray-400 hover:bg-gray-500'>
                                            <HugeiconsIcon icon={UnavailableIcon} size={15}/>
                                        </ActionButtonWrapper>
                                    :   <ConfirmButton onClick={() => setSelectedMaterial({id : row.id, status : 'enable'})}/>
                                }
                                {
                                    (!row.locked) &&
                                    <>
                                        <LockActionButton onClick={() => setSelectedMaterial({id : row.id, status : 'lock'})}/>
                                        <DeleteActionButton />
                                    </>
                                }
                                <Link href={route('warehouse.material.view', {id : row.id})}>
                                    <ViewActionButton />
                                </Link>
                            </ActionButtons>
                        </td>
                    </>}
                    />
            </div>
            {
                showAddMaterialModel &&
                <AddMaterialModel hideModel={() => setShowAddMaterialModel(false)} customFields={customFields}/>
            }

            {
                (selectedMaterial && ["enable", "disable"].includes(selectedMaterial.status)) &&
                <ConfirmToggleMaterialStatus hideModel={() => setSelectedMaterial(null)} materialId={selectedMaterial.id} status={selectedMaterial.status}/>
            }

            {
                (selectedMaterial && selectedMaterial.status === "lock") &&
                <ConfirmLockMaterial hideModel={() => setSelectedMaterial(null)} materialId={selectedMaterial.id}/>
            }
        </div>
    )
}

const ConfirmToggleMaterialStatus = ({hideModel = () => {}, materialId, status}) => {
    const { post, processing } = useForm({
        materialId,
        status
    })
    const queryClient = useQueryClient()
    
    const toggleMaterialStatus = () => post(route('warehouse.material.toggle'), responseHandler(hideModel, ['warehouse-raw-materials'], queryClient))

    return <ConfirmationModel
        hideModel={hideModel}
        message={`You want ${status} this material. ${status == 'disable' ? `Once ${status}d, No new stock for this material can be added` : ''}`}
        onConfirm={toggleMaterialStatus}
        confirmText={status.charAt(0).toUpperCase() +  status.slice(1)}
        processing={processing}
    />
}

const ConfirmLockMaterial = ({hideModel = () => {}, materialId}) => {
    const { post, processing } = useForm({
        id : materialId
    })

    const queryClient = useQueryClient()

    const lockMaterial = () => post(route('warehouse.material.lock'), responseHandler(hideModel, ['warehouse-raw-materials'], queryClient))

    return <ConfirmationModel
        hideModel={hideModel}
        message={`You want lock this material. Once After this materia is locked. You will not be able to modify details for this material`}
        onConfirm={lockMaterial}
        confirmText='Lock'
        processing={processing}
    />
}

const DeleteMaterial = ({hideModel = () => {}, materialId}) => {
    const { delete : deleteMaterial } = useForm({
        materialId
    })

    const queryClient = useQueryClient()
    const handleDelete = () => deleteMaterial(route('warehouse.material.delete'), responseHandler(hideModel, ['warehouse-raw-materials'], queryClient))

    return <ConfirmationModel
        hideModel={hideModel}
        message='Are you sure'
        confirmText='Delete'
        onConfirm={handleDelete}
    />
}

const AddMaterialModel = ({hideModel, customFields}) => {

    const [data, setData] = useState({
        id : "",
        vender_id : "",
        name : "",
        group_code : "",
        unit_length : "",
        unit_width : "",
        unit_height : "",
        measurement_unit : "",
        unit_weight : "",
        weighing_unit : "",
        color : "",
        size: "",
        threshold_unit : "",
        tests : [],
        discounts : [],
    })
    const materialIdRef = useRef(null)
    const [selectLocations, setSelectedLocations] = useState([])
    const [basketPath, setBasketPath] = useState({warehouse : null, lane : null, bay : null, level : null, basket : null})


    const storeMaterial = useMutation({
        mutationKey : ['store-material'],
        mutationFn : (newMaterial) =>  axios.post(route('warehouse.material.store'), newMaterial),
        onError : (err) => handleMutationError(err)
    })

    const handleStepChange = async (step) => {
        try {
            const payload = {...data, step, id : materialIdRef.current}
            
            const res = await storeMaterial.mutateAsync(payload)
            
            if(!payload.id){
                toast.success("New Material added successfully")
            }else{
                toast.success("Material updated successfully")
            }

            const newId = res.data?.id

            if(newId){
                materialIdRef.current = newId
            }
            
            setData(prev => ({...prev, id : newId}))

            return true
        } catch (err) {
            return false
        }
    }

    return <Model title='Add New Material' modelClassName={'w-250'} hideModel={hideModel}>
        <StepForm
            steps={[
                "Info",
                "Warehouse",
                "Metrics",
                "Certificates",
                "Testing",
                "Discounts"
            ]}
            onChange={handleStepChange}
            modelFooter={true}
            hideModel={hideModel}
            submitForm={hideModel}
            form={[
                <div className="grid grid-cols-2 gap-x-3 gap-y-5 py-3">
                    <DependentSelectBox
                        module={'vender'}
                        params={{ folder : "Warehouse", type : "supplier" }}
                        idColumn={'id'}
                        valueColumn={['first_name', 'last_name']}
                        id={'select-vender'} name={'select-vender'} label={'Select Vender'} className={'m-0'}
                        onChange={e => setData({...data, vender_id : e.target.value})}/>
                    <FormBuilder
                        builder={[
                            {
                                tag : "input",
                                id : "material_name",
                                name : "material_name",
                                label : "Material Name",
                                className : "m-0",
                                onChange : e => setData({...data, name : e.target.value}),
                                value : data.name
                            },
                            {
                                tag : "input",
                                id : "group_code",
                                name : "group_code",
                                label : "Group Code",
                                className : "m-0",
                                onChange : e => setData({...data, group_code : e.target.value}),
                                value : data.group_code
                            }
                        ]}
                    />
                    <RenderCustomFields data={data} setData={setData} customFields={customFields} subModule='Info' />
                </div>,
                <div className="grid grid-cols-2 gap-x-2 gap-y-5 py-3">
                    <DependentSelectBox 
                        label={'Warehouse'}
                        module={'warehouse'}
                        params={{ folder : "Warehouse"}}
                        idColumn={'id'}
                        valueColumn={'name'}
                        onChange={e => {
                            setBasketPath({warehouse : e.target.value, lane : null, bay : null, level : null, basket : null})
                        }}
                        value={basketPath.warehouse}
                        />
                    <div className="col-span-2 flex flex-col gap-3">
                        <WarehouseMap warehouseId={basketPath.warehouse} materialId={data.id}/>
                    </div>
                </div>,
                <div className="grid grid-cols-2 gap-x-2 gap-y-5 py-3">
                    <div className="col-span-2 grid grid-cols-4 gap-x-3 gap-y-5 py-3">
                        <FormBuilder
                            builder={[
                                {
                                    tag : "input",
                                    id : "unit_length",
                                    name : "unit_length",
                                    label : "Unit Length",
                                    className : "m-0",
                                    value : data.unit_length,
                                    onChange : e => setData(prev => ({...prev, unit_length : e.target.value}))
                                },
                                {
                                    tag : "input",
                                    id : "unit_width",
                                    name : "unit_width",
                                    label : "Unit Width",
                                    className : "m-0",
                                    value : data.unit_width,
                                    onChange : e => setData(prev => ({...prev, unit_width : e.target.value}))
                                },
                                {
                                    tag : "input",
                                    id : "unit_height",
                                    name : "unit_height",
                                    label : "Unit Height",
                                    className : "m-0",
                                    value : data.unit_height,
                                    onChange : e => setData(prev => ({...prev, unit_height : e.target.value}))
                                }
                            ]}
                        />
                        <DependentSelectBox
                            module={'dependency'}
                            params={{ folder : "Warehouse", type : "measurement" }}
                            idColumn={'id'}
                            valueColumn={'value'}
                            id={'measurement_unit'} name={'measurement_unit'} label={'Measurement Unit'} className={'m-0'}
                            value={data.measurement_unit}
                            onChange={e => setData(prev => ({...prev, measurement_unit : e.target.value}))}
                            />
                        <FormBuilder
                            builder={[{
                                tag : "input",
                                type : "number",
                                id : "unit_weight",
                                name : "unit_weight",
                                label : "Unit Weight",
                                className : "m-0 col-span-2",
                                value : data.unit_weight,
                                onChange : e => setData(prev => ({...prev, unit_weight : e.target.value}))
                            }]}
                        />
                        <DependentSelectBox
                            module={'dependency'}
                            params={{ folder : "Warehouse", type : "measurement" }}
                            idColumn={'id'}
                            valueColumn={'value'}
                            id={'measurement_unit'} name={'measurement_unit'} label={'Measurement Unit'} className={'m-0'}
                            value={data.weighing_unit}
                            onChange={e => setData(prev => ({...prev, weighing_unit : e.target.value}))}
                            />
                        <FormBuilder
                            builder={[
                                {
                                    tag : "input",
                                    id : "material_color",
                                    name : "material_color",
                                    label : "Color",
                                    className : "m-0 col-span-2",
                                    value : data.color,
                                    onChange : e => setData(prev => ({...prev, color : e.target.value}))
                                },
                                {
                                    tag : "input",
                                    id : "material_size",
                                    name : "material_size",
                                    label : "Size",
                                    className : "m-0 col-span-2",
                                    value : data.size,
                                    onChange : e => setData(prev => ({...prev, size : e.target.value}))
                                },
                                {
                                    tag : "input",
                                    id : "threshold_unit",
                                    name : "threshold_unit",
                                    label : "Threshold Unit",
                                    className : "m-0 col-span-2",
                                    value : data.threshold_unit,
                                    onChange : e => setData(prev => ({...prev, threshold_unit : e.target.value}))
                                }
                            ]}
                        />
                    </div>
                    <RenderCustomFields data={data} setData={setData} customFields={customFields} subModule='Metrics' />
                </div>,
                <div className="grid grid-cols-2 gap-x-2 gap-y-5 py-3">
                    <RenderCustomFields data={data} setData={setData} customFields={customFields} subModule='Certificates' />
                </div>,
                <div>
                    <MaterialTests materialId={data.id} tests={data.tests} setTests={test => setData({...data, tests : [...data.tests, test]})}/>
                </div>,
                <div>
                    <MaterialDiscounts materialId={data.id} discounts={data.discounts} setDiscounts={discount => setData({...data, discounts : [...data.discounts, discount]})}/>
                </div>
            ]}
            />
    </Model>
}

export default Main