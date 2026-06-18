import React, { useState } from 'react'
import { AddButton, DependentSelectBox, PageDescription, PageHeading, StepForm } from '../../../Components/Helper'
import Model, { ModelFooter } from '../../../Components/Models'
import { useForm } from '@inertiajs/react'
import { FormBuilder, LoadingButtonText, SecondaryButton } from '../../../Components/Form'
import RenderCustomFields from '../../../Components/CustomField'
import { HugeiconsIcon } from '@hugeicons/react'
import { Card, PercentIcon, TapeMeasureIcon } from '@hugeicons/core-free-icons'
import { route } from 'ziggy-js'
import { Table } from '../../../Components/Table'
import { responseHandler } from '../../../config/utils'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { CardTable } from '../../../Components/Card'

const Main = ({customFields}) => {

    const [showAddStockModel, setShowAddStockModel] = useState(false)
    const [selectedStockOrder, setSelectedStockOrder] = useState(null)
    const [showArrivedStockModel, setShowArrivedStockModel] = useState(false)

    return (
        <div className='col-span-12 flex items-center justify-center'>
            <div className="w-[95%] lg:w-[80%]">
                <div className="flex items-center justify-between">
                    <div>
                        <PageHeading>Stock</PageHeading>
                        <PageDescription>Manage stock availablity from this page.</PageDescription>
                    </div>
                </div>
                <div className="flex items-center justify-between my-3">
                    <div className='flex'>

                    </div>
                    <div className="flex gap-3">
                        <AddButton onClick={() => setShowAddStockModel(true)}>Add Stock Order</AddButton>
                    </div>
                </div>
                <Table
                    name='warehouse-stock-table'
                    url={route('warehouse.get.stock')}
                    columns={[
                        {label : "Order"},
                        {label : "Warehouse"},
                        {label : "Vender"},
                        {label : "Material"},
                        {label : "Units Ordered"},
                        {label : "Expected Delivery"},
                        {label : "Order Form Number"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.stock_name}</td>
                        <td>{row.warehouse?.name}</td>
                        <td>{row.vender_id}</td>
                        <td>{row.material_id}</td>
                        <td>{row.units_ordered}</td>
                        <td>{row.expected_delivery}</td>
                        <td>{row.order_form_number}</td>
                    </>}
                    toolbar={(selectStocks => {
                        if(selectStocks.length === 1){
                            return <>
                                <SecondaryButton onClick={() => {
                                    setShowArrivedStockModel(true)
                                    setSelectedStockOrder(selectStocks[0])
                                }} className={'px-5 text-sm'}>Arrived</SecondaryButton>
                            </>
                        }
                    })}
                />
            </div>
            {
                showAddStockModel &&
                <AddStockModel hideModel={() => setShowAddStockModel(false)} customFields={customFields}/>
            }
            {
                showArrivedStockModel &&
                <ArrivedStockModel stockOrderId={selectedStockOrder} hideModel={() => setShowArrivedStockModel(false)}/>
            }
        </div>
    )
}

const AddStockModel = ({hideModel = () => {}, customFields = []}) => {
    const queryClient = useQueryClient()
    const [showMaterialDiscounts, setShowMaterialDiscounts] = useState(false)
    const [showMaterialMatrices, setShowMaterialMatrices] = useState(false)

    const {data, setData, post, processing, hasErrors} = useForm({
        vender_id : "",
        material_id : "",
        units_ordered : "",
        expected_delivery : "",
        payment_date : "",
        order_form_number : "",
        warehouse_id : ""
    })

    const handleStepChange = async (step) => {
        if(step == 1){
            post(route('warehouse.stock.store'), responseHandler(hideModel, 'warehouse-stock-table', queryClient))

            if(hasErrors)
                return false
        }
        return true
    }

    

    return <Model title='Add Stock Order' hideModel={hideModel} modelClassName={'w-150'}>
        <StepForm
            hideModel={hideModel}
            steps={["Order", "Info"]}
            processing={processing}
            modelFooter={true}
            onChange={handleStepChange}
            form={[
                <div className='grid grid-cols-2 gap-x-3 gap-y-5 pt-5'>
                    <DependentSelectBox
                        module={'warehouse'} params={{folder : "Warehouse"}} idColumn={'id'} valueColumn={'name'} className={'col-span-2'}
                        id={'warehouse_id'} name={'warehouse_id'} label={'Select Warehouse'} value={data.warehouse_id} onChange={e => setData("warehouse_id", e.target.value)}
                    />
                    <DependentSelectBox
                        module={'vender'} params={{folder : "Warehouse", type : "supplier"}} idColumn={'id'} valueColumn={['first_name', 'last_name']}
                        id={'vender_id'} name={'vender_id'} label={'Select Vender'} value={data.vender_id} onChange={e => setData("vender_id", e.target.value)}
                    />
                    <DependentSelectBox
                        module={'material'} params={{folder : "Warehouse", vender_id : data.vender_id, locked : 1, status : 1}} idColumn={'id'} valueColumn={['name', 'group_code']}
                        id={'material_id'} name={'material_id'} label={'Select Material'} value={data.material_id} onChange={e => setData("material_id", e.target.value)}
                    />
                    <div onClick={() => setShowMaterialMatrices(true)} className='bg-teal-100 text-teal-400 px-3 py-1.5 border border-teal-300 rounded-xl text-xs flex gap-3 items-center cursor-pointer'>
                        <HugeiconsIcon icon={TapeMeasureIcon} className='text-teal-600'/> <span>Show Material Metrices</span>
                    </div>
                    <div onClick={() => setShowMaterialDiscounts(true)} className='bg-sky-100 text-sky-400 px-3 py-1.5 border border-sky-300 rounded-xl text-xs flex gap-3 items-center cursor-pointer'>
                        <HugeiconsIcon icon={PercentIcon} className='text-sky-600' size={16}/> <span>Show Material Discounts</span>
                    </div>
                </div>,
                <div className='grid grid-cols-2 gap-x-3 gap-y-5 pt-5'>
                    <FormBuilder 
                        builder={[
                            { tag : "input", id : "units_ordered", name : "units_ordered", label : "Units Ordered", value : data.units_ordered, onChange : (e) => setData("units_ordered", e.target.value) },
                            { tag : "input", type : "date", id : "expected_delivery", name : "expected_delivery", label : "Expected Delivery", value : data.expected_delivery, onChange : (e) => setData("expected_delivery", e.target.value) },
                            { tag : "input", type : "date", id : "payment_date", name : "payment_date", label : "Payment Date", value : data.payment_date, onChange : (e) => setData("payment_date", e.target.value) },
                            { tag : "input", id : "order_form_number", name : "order_form_number", label : "Order Form Number", value : data.order_form_number, onChange : (e) => setData("order_form_number", e.target.value) },
                        ]}
                    />
                    <RenderCustomFields customFields={customFields} subModule='Info' data={data} setData={setData}/>
                </div>
            ]}
        />
        {
            showMaterialDiscounts && data.material_id &&
            <MaterialDiscountsModel materialId={data.material_id} hideModel={() => setShowMaterialDiscounts(false)}/> 
        }

        {
            showMaterialMatrices && data.material_id && 
            <MaterialMatricesModel materialId={data.material_id} hideModel={() => setShowMaterialMatrices(false)}/>
        }
    </Model>
}

const MaterialMatricesModel = ({materialId, hideModel}) => {

    const {data : material = {}} = useQuery({
        queryKey : ['material-info-table', materialId],
        queryFn : () => axios.get(route('warehouse.get.material', {id : materialId})).then(res => res.data),
        enabled : !!materialId
    })

    return <Model title='Material Matrices' hideModel={hideModel} modelClassName={'w-100'}>
        <div className="pt-5">
            <CardTable row={[
                ["Unit Length", [material.unit_length, material.measurement_unit?.value].join(" ")],
                ["Unit Width", [material.unit_width, material.measurement_unit?.value].join(" ")],
                ["Unit Height", [material.unit_height, material.measurement_unit?.value].join(" ")],
                ["Unit Weight", [material.unit_weight, material.weighing_unit?.value].join(" ")],
                ["Size", material.size],
                ["Color", material.color],
                ["Threshold Unit", material.threshold_unit],
            ]} />
        </div>
    </Model>
}

const MaterialDiscountsModel = ({materialId, hideModel}) => {
    return <Model title='Material Discounts' hideModel={hideModel} modelClassName={'w-200'}>
        <div className="pt-5">
            <Table
                url={route('warehouse.get.material.discounts')}
                params={[{material_id : materialId}]}
                name='material-discounts-table'
                checkbox={false}
                columns={[
                    {label : "Level"},
                    {label : "Min Units"},
                    {label : "Max Units"},
                    {label : "Base Price"},
                    {label : "Discount"},
                    {label : "Discounted Price"},
                ]}
                renderer={(row) => <>
                    <td>{row.level}</td>
                    <td>{row.min_units}</td>
                    <td>{row.max_units}</td>
                    <td>{row.base_price}</td>
                    <td>{row.discount_percentage} %</td>
                    <td>{row.base_price - ( (row.base_price / 100 ) * row.discount_percentage )}</td>
                </>}
            />
        </div>
    </Model>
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
                params={stockOrderId ? [{stock_order_id : stockOrderId}] : []}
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
                    { tag : "input", type : "date", id : "mfg_date", name : "mfg_date", label : "Manufacturing Date", value : data.mfg_date, onChange : e => setData("mfg_date", e.target.value), className : "mb-3" },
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