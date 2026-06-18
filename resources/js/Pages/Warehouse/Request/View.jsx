import React, { useState } from 'react'
import { ActionButtons, ActionButtonWrapper, BackButton, DependentSelectBox, PageDescription, PageWraper, ViewActionButton } from '../../../Components/Helper'
import ViewHeader from '../../../Components/ViewHeader'
import { Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import { PinLocation01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import Model, { ConfirmationModel, ModelFooter } from '../../../Components/Models'
import WarehouseMap from '../../../Components/WarehouseMap'
import { useForm } from '@inertiajs/react'
import { Button, ConfirmButton, FormBuilder, SecondaryButton } from '../../../Components/Form'
import toast from 'react-hot-toast'
import { showErrors } from '../../../config/utils'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

const View = ({request}) => {

    const [showBasketLocations, setShowBasketLocations] = useState(null)
    const [releaseMaterial, setReleaseMaterial] = useState(null)
    const [materialRequest, setMaterialRequest] = useState(null)

    return (
        <PageWraper>
            <BackButton href={'../'}/>
            <div className="flex items-center justify-between">
                <ViewHeader title='Request'>
                    <PageDescription>{request.get_production.production_name}</PageDescription>
                </ViewHeader>
                <div className='flex gap-2'>
                    {
                        request.status === 1 ?
                            <ConfirmRelease productionId={request.production_lot_id} iteration={request.iteration}/>
                        :   <RollbackRelease productionId={request.production_lot_id} iteration={request.iteration}/>
                    }
                </div>
            </div>
            <div className="mt-5">
                <Table
                    name='table-materials-request'
                    url={route('warehouse.get.material.requested', {requestId : request.id})}
                    columns={[
                        {label : "Material"},
                        {label : "Qty Requested"},
                        {label : "Issued"},
                        {label : "Action"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.material_group.material.name}</td>
                        <td>{row.qty}</td>
                        <td>{row.issued_weight}</td>
                        <td>
                            <ActionButtons>
                                <ActionButtonWrapper 
                                    onClick={() => setShowBasketLocations(row.material_group.material.id)}
                                    title={'Material Locations'} className={'bg-amber-400 hover:bg-amber-500'}>
                                    <HugeiconsIcon icon={PinLocation01Icon} size={15}/>
                                </ActionButtonWrapper>
                                <ViewActionButton onClick={() => {
                                    setReleaseMaterial(row.material_group.material)
                                    setMaterialRequest(row.id)
                                }}/>
                            </ActionButtons>
                        </td>
                    </>}
                />
            </div>

            {
                showBasketLocations &&
                <MaterialLocations materialId={showBasketLocations} hideModel={() => setShowBasketLocations(null)}/>
            }

            {
                releaseMaterial &&
                <MaterialReleaseForm requestId={materialRequest} material={releaseMaterial} hideModel={() => setReleaseMaterial(null)} canAdd={request.status === 1}/>
            }
        </PageWraper>
    )
}

const RollbackRelease = ({productionId, iteration}) => {

    const [showConfirmModel, setShowConfirmModel] = useState(false)
    const {post, processing} = useForm({
        productionId : productionId,
        iteration : iteration
    })
    const queryClient = useQueryClient()

    const handleSubmit = (e) => {
        e.preventDefault()

        if(iteration !== 1){
            toast.error("Material relased for in production lots caanot be roll backed. " + iteration)
            return
        }

        post(route('warehouse.material.request.rollback'), {
            onSuccess : page => {
                queryClient.invalidateQueries(['table-materials-request'])
                setShowConfirmModel(false)
                toast.success("Request status updated successfully.")
            },
            onError : err => showErrors(err)
        })
    }


    return <>
        <SecondaryButton onClick={() => setShowConfirmModel(true)}>Rollback Release</SecondaryButton>
        {
            showConfirmModel &&
            <ConfirmationModel
                hideModel={() => setShowConfirmModel(false)}
                message='Are you sure you want to remove all issued materials from this request?'
                processing={processing}
                onConfirm={handleSubmit}
                confirmText='Rollback Issuances'
            />
        }

    </>
}

const ConfirmRelease = ({productionId, iteration}) => {

    const [showConfirmModel, setShowConfirmModel] = useState(false)
    const {post, processing} = useForm({
        productionId : productionId,
        iteration : iteration
    })
    const queryClient = useQueryClient()

    const handleSubmit = (e) => {
        e.preventDefault()

        post(route('warehouse.material.request.release'), {
            onSuccess : page => {
                queryClient.invalidateQueries(['table-materials-request'])
                setShowConfirmModel(false)
                toast.success("Request status updated successfully.")
            },
            onError : err => showErrors(err)
        })
    }

    return <><Button onClick={() => setShowConfirmModel(true)} className={'text-sm px-3'}>Release Materials</Button>
    {
        showConfirmModel &&
        <ConfirmationModel
            hideModel={() => setShowConfirmModel(false)}
            message='Are you sure you want to release these materials?'
            processing={processing}
            onConfirm={handleSubmit}
            confirmText='Release Materials'
        />
    }

    </>
}

const MaterialReleaseForm = ({requestId, material, hideModel = () => {}, canAdd = true}) => {

    const { post, data, setData, resetAndClearErrors } = useForm({
        requestId : requestId,
        stockBatch : "",
        units : "",
        weight : ""
    })
    const queryClient = useQueryClient()

    const handleSubmit = (e) => {
        e.preventDefault()

        if(data.stockBatch == '' || data.units == '' || data.weight == ''){
            toast.error("All fields are mandatory")
            return
        }

        post(route('warehouse.material.request.addItem'), {
            onError : err => showErrors(err),
            onSuccess : page => {
                queryClient.invalidateQueries(['material-issuences', 'table-materials-request'])
                toast.success("Batch added successfully")
                resetAndClearErrors()
            }
        })
    }

    const { data : materialIssuences = [] } = useQuery({
        queryKey : ['material-issuences', requestId],
        queryFn : () => axios.get(route('warehouse.get.material.issuences', {requestId : requestId})).then(res => res.data),
        enabled : !!requestId
    })

    return <Model modelClassName={'w-180'} title={`Release ${material.name}`}  hideModel={hideModel}>
        <div className='my-5'>
            {
                canAdd &&
                <div className="flex gap-3">
                    <div className="grid grid-cols-3 gap-2">
                        <FormBuilder
                            builder={[
                                {tag : "input", label : "Stock Batch", type : "text", value : data.stockBatch, onChange : e => setData("stockBatch", e.target.value)},
                                {tag : "input", label : "Units", type : "number", value : data.units, onChange : e => {
                                    setData("units", e.target.value)
                                    setData("weight", e.target.value * material.unit_weight)
                                }},
                                {tag : "input", label : "Weight", type : "number", value : data.weight, onChange : e => setData("weight", e.target.value)},
                            ]}
                        />
                    </div>
                    <div className='flex items-center justify-end'>
                        <ConfirmButton onClick={handleSubmit} className={'px-3 text-sm py-1.5'}>Add</ConfirmButton>
                    </div>
                </div>
            }
            <div className="my-3">
                <table className='table w-full'>
                    <thead>
                        <tr>
                            <th></th>
                            <th>Stock Batch</th>
                            <th>Units</th>
                            <th>Qty (Weight)</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            materialIssuences.map(row => <tr>
                                <td></td>
                                <td>{row.stock_batch.stock_item_name}</td>
                                <td>{row.qty}</td>
                                <td>{row.weight}</td>
                                <td></td>
                            </tr>)
                        }
                    </tbody>
                </table>
            </div>

        </div>
        <ModelFooter
            onCancel={hideModel}
            showConfirmButton={false}
            onConfirm={hideModel}
            cancelChildren='Close'
        />
    </Model>
}

const MaterialLocations = ({hideModel, materialId}) => {

    const [selectedWarehouse, setSelectedWarehouse] = useState(null)

    return <Model title='Locations' hideModel={hideModel}>
        <div className='my-3'>
            <DependentSelectBox
                label={'Warehouse'}
                module={'warehouse'}
                params={{ folder : "Warehouse"}}
                idColumn={'id'}
                valueColumn={'name'}
                onChange={e => {
                    setSelectedWarehouse(e.target.value)
                }}
                value={selectedWarehouse}
                />
            <div className="col-span-2 flex flex-col gap-3 my-3">
                <WarehouseMap warehouseId={selectedWarehouse} materialId={materialId}/>
            </div>
        </div>
        <ModelFooter
            showCancelButton={false}
            onConfirm={hideModel}
            
        />
    </Model>
}

export default View