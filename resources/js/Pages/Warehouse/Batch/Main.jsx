import React, { Activity, useEffect, useState } from 'react'
import { PageHeading, PageDescription, AddButton, DependentSelectBox } from '../../../Components/Helper'
import { DataTable, Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import { LoadingButtonText, SecondaryButton, Select } from '../../../Components/Form'
import Model, { ModelFooter } from '../../../Components/Models'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { useForm } from '@inertiajs/react'
import { responseHandler } from '../../../config/utils'

const Main = () => {

    const [showUpdateStatusModel, setShowUpdateStatusModel] = useState(false)
    const [selectedBatch, setSelectedBatch] = useState(null)
    const [printLabels, setPrintLabels] = useState(false)

    return (
        <div className='col-span-12 flex items-center justify-center'>
            <div className="w-[95%] lg:w-[80%]">
                <div className="flex items-center justify-between my-3">
                    <div>
                        <PageHeading>Stock Batches</PageHeading>
                        <PageDescription>Manage stock items status from this page.</PageDescription>
                    </div>
                </div>
                <Table
                    name='warehouse-stock-batch-table'
                    url={route('warehouse.get.stock.batch')}
                    columns={[
                        {label : "ID"},
                        {label : "Stock"},
                        {label : "Qty"},
                        {label : "Status"},
                        {label : "Manufacturing Date"},
                        {label : "Expiry date"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.stock_item_name}</td>
                        <td>{row.stock_order_id}</td>
                        <td>{row.available_qty}</td>
                        <td>{row.item_status?.value}</td>
                        <td>{row.mfg_date}</td>
                        <td>{row.expiry_period_months}</td>
                    </>}
                    toolbar={(selectIds) => {
                        if(selectIds.length === 1)
                            return <>
                                <SecondaryButton onClick={() => {
                                    setShowUpdateStatusModel(true)
                                    setSelectedBatch(selectIds[0])
                                }} className={'text-xs px-4'}>Update Status</SecondaryButton>
                                <SecondaryButton onClick={() => {
                                    setPrintLabels(true)
                                    setSelectedBatch(selectIds[0])
                                }} className={'text-xs px-4'}>Print Labels</SecondaryButton>
                            </>
                    } }
                />
            </div>
            {
                showUpdateStatusModel && selectedBatch &&
                <UpdateStatusModel selectBatch={selectedBatch} hideModel={() => setShowUpdateStatusModel(false)}/>
            }

            {
                printLabels && selectedBatch &&
                <PrintLabelModel />
            }
        </div>
    )
}

const UpdateStatusModel = ({selectBatch, hideModel = () => {}}) => {

    console.log(selectBatch);
    

    const queryClient = useQueryClient()
    const {data = [], isLoading} = useQuery({
        queryKey : ['warehouse-stock-batch-data', selectBatch],
        queryFn : () => axios.get(route('warehouse.stock.batch.data.get', selectBatch)).then(res => res.data),
        enabled : !!selectBatch
    })

    const {data : formData, setData, processing, post} = useForm({
        stock_batch_id : selectBatch,
        status : data.status ?? ""
    })

    useEffect(() => {
        if(formData.status === ""){
            setData("status", data.status)
        }
    }, [data])

    const handleSubmit = () => {
        post(route('warehouse.stock.batch.status.update'), responseHandler(hideModel, 'warehouse-stock-batch-table', queryClient))
    }

    return <Model title='Update Batch Status' hideModel={hideModel} modelClassName={'w-150'}>
        <Activity mode={isLoading ? 'hidden' : 'visible'}>
            <div className='my-5'>
                <div className="flex w-full gap-5 mb-10">
                    <div className="size-10 bg-blue-900 rounded-xl text-2xl flex items-center justify-center text-white">
                        {data.is_batch ? "B" : "U"}
                    </div>
                    <div className="flex grow justify-between items-center">
                        <div>
                            <p className='text-sm'>BATCH : <span className='font-semibold'>{data.stock_item_name}</span></p>
                            <p className='text-sm text-gray-500'>Qty : {data.qty}</p>
                        </div>
                        <div>
                            <p className='text-sm text-gray-500'>MFG : {data.mfg_date}</p>
                            <p className='text-sm text-gray-500'>Expires in : {data.expiry_period_months} Months</p>
                        </div>
                    </div>
                </div>
                <div className="mb-8">
                    <p className='text-sm text-gray-500'>Status : {data.item_status?.value}</p>
                    <p className='text-sm text-gray-500'>Material : {data.order?.material?.name}</p>
                    <p className='text-sm text-gray-500'>Stock : {data.order?.stock_name}</p>
                </div>
                <DependentSelectBox
                    module={'dependency'}
                    params={{folder : "Warehouse", type : "label"}}
                    idColumn={'id'}
                    valueColumn={'value'}
                    id={'select_status'}
                    name={'select_status'}
                    label={'Select Status'}
                    value={formData.status}
                    defaultValue={data.status}
                    onChange={e => setData("status", e.target.value)}
                />
            </div>
            <ModelFooter
                confirmChildren={
                    processing ? <LoadingButtonText>Processing</LoadingButtonText> : "Confirm"
                }
                onCancel={hideModel}
                onConfirm={handleSubmit}
            />
        </Activity>
    </Model>
}

export default Main