import React, { useState } from 'react'
import { ActionButtons, AddButton, PageDescription, PageHeading, ViewActionButton } from '../../../Components/Helper'
import Model, { ModelFooter } from '../../../Components/Models'
import { Link, useForm } from '@inertiajs/react'
import { FormBuilder, LoadingButtonText, SecondaryButton } from '../../../Components/Form'
import { route } from 'ziggy-js'
import { Table } from '../../../Components/Table'
import { responseHandler } from '../../../config/utils'
import { useQueryClient } from '@tanstack/react-query'

const Main = ({customFields}) => {

    const [selectedStockOrder, setSelectedStockOrder] = useState(null)
    const [showArrivedStockModel, setShowArrivedStockModel] = useState(false)

    return (
        <div className='col-span-12 flex items-center justify-center'>
            <div className="w-[95%] lg:w-[80%]">
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <PageHeading>RM Testing</PageHeading>
                        <PageDescription>New stock to test are listed here.</PageDescription>
                    </div>
                </div>
                <Table
                    name='warehouse-stock-table'
                    url={route('warehouse.get.test')}
                    columns={[
                        {label : "Stock ID"},
                        {label : "Manufacturing date"},
                        {label : "Units"},
                        {label : "Date Arrived"},
                        {label : "Actions"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.batch?.stock_item_name}</td>
                        <td>{row.batch?.mfg_date}</td>
                        <td>{row.batch?.qty}</td>
                        <td>{new Date(row.batch?.created_at).toLocaleDateString().replaceAll('/', ' ')}</td>
                        <td>
                            <ActionButtons>
                                <Link href={route('warehouse.test.view', {id : row.batch?.id})}>
                                    <ViewActionButton />
                                </Link>
                            </ActionButtons>
                        </td>
                    </>}
                />
            </div>
            {
                showArrivedStockModel &&
                <ArrivedStockModel stockOrderId={selectedStockOrder} hideModel={() => setShowArrivedStockModel(false)}/>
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