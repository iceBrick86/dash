import React, { useState } from 'react'
import { AddButton, DependentSelectBox, PageDescription, PageHeading, StepForm } from '../../../Components/Helper'
import Model, { ModelFooter } from '../../../Components/Models'
import { useForm } from '@inertiajs/react'
import { FormBuilder, LoadingButtonText, SecondaryButton } from '../../../Components/Form'
import RenderCustomFields from '../../../Components/CustomField'
import { HugeiconsIcon } from '@hugeicons/react'
import { PercentIcon, TapeMeasureIcon } from '@hugeicons/core-free-icons'
import { route } from 'ziggy-js'
import { Table } from '../../../Components/Table'
import { responseHandler } from '../../../config/utils'
import { useQueryClient } from '@tanstack/react-query'

const Main = ({customFields}) => {

    const [selectedStockOrder, setSelectedStockOrder] = useState(null)

    return (
        <div className='col-span-12 flex items-center justify-center'>
            <div className="w-[95%] lg:w-[80%]">
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <PageHeading>Arriving Stock</PageHeading>
                        <PageDescription>Manage stock availablity from this page.</PageDescription>
                    </div>
                </div>
                <Table
                    name='warehouse-stock-table'
                    url={route('warehouse.get.stock')}
                    columns={[
                        {label : "Order"},
                        {label : "Material"},
                        {label : "Units Ordered"},
                        {label : "Units Arrived"},
                        {label : "Expected Delivery"},
                        {label : "Order Form Number"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.stock_name}</td>
                        <td>{row.material_id}</td>
                        <td>{row.units_ordered}</td>
                        <td>{row.arrived_units}</td>
                        <td>{row.expected_delivery}</td>
                        <td>{row.order_form_number}</td>
                    </>}
                    toolbar={(selectStocks => {
                        if(selectStocks.length === 1){
                            return <>
                                <SecondaryButton onClick={() => {
                                    setSelectedStockOrder(selectStocks[0])
                                    
                                }} className={'px-5 text-sm'}>Arrived</SecondaryButton>
                            </>
                        }
                    })}
                />
            </div>
            {
                selectedStockOrder &&
                <ArrivedStockModel stockOrderId={selectedStockOrder} hideModel={() => setSelectedStockOrder(null)}/>
            }
        </div>
    )
}

const ArrivedStockModel = ({stockOrderId, hideModel = () => {}}) => {
    
    const [showAddArrivedBatchModel, setShowAddArrivedBatchModel] = useState(false)

    return <Model title='Arrived Batches' hideModel={hideModel} modelClassName={'w-200'}>
        <div className='mt-5'>
            <div className="flex items-center justify-between py-3">
                <div></div>
                <AddButton onClick={() => setShowAddArrivedBatchModel(true)}>Add Batch</AddButton>
            </div>
            <Table
                name='warehouse-stock-batch-table'
                url={route('warehouse.get.stock.batch')}
                params={[{stock_order_id : stockOrderId}]}
                checkbox={false}
                columns={[
                    {label : "Units"},
                    {label : "Manufactuing Date"},
                    {label : "Expirs In Months"}
                ]}
                renderer={(row) => <>
                    <td>{row.qty}</td>
                    <td>{row.mfg_date}</td>
                    <td>{row.expiry_period_months}</td>
                </>}
            />
        </div>

        {
            showAddArrivedBatchModel &&
            <AddArrivedBatchModel stockOrderId={stockOrderId} hideModel={() => setShowAddArrivedBatchModel(false)}/>
        }
    </Model>
}

const AddArrivedBatchModel = ({stockOrderId, hideModel = () => {}}) => {
    const queryClient = useQueryClient()
    const {data, setData, post, processing} = useForm({
        stock_order_id : stockOrderId,
        units : "",
        mfg_date : "",
        expiry_period_months : ""
    })

    const handleSubmit = () => {
        post(route('warehouse.stock.batch.store'), responseHandler(hideModel, 'warehouse-stock-batch-table', queryClient))
    }

    return <Model title='Add Arrived Batch' hideModel={hideModel}>
        <div className='mt-5'>
            <FormBuilder
                builder={[
                    { tag : "input", type : "number", id : "units", name : "units", label : "Units", value : data.units, onChange : e => setData("units", e.target.value), className : "mb-3" },
                    { tag : "input", type : "number", type : "date", id : "mfg_date", name : "mfg_date", label : "Manufacturing Date", value : data.mfg_date, onChange : e => setData("mfg_date", e.target.value), className : "mb-3" },
                    { tag : "input", type : "number", id : "expiry_period_months", name : "expiry_period_months", label : "Expires In Months", value : data.expiry_period_months, onChange : e => setData("expiry_period_months", e.target.value), className : "mb-3" },
                ]}
            />
        </div>
        <ModelFooter
            onCancel={hideModel}
            onConfirm={handleSubmit}
            confirmChildren={
                processing ? <LoadingButtonText>Processing</LoadingButtonText> : "Confirm"
            }
        />
    </Model>
} 

export default Main