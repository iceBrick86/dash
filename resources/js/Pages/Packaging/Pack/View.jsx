import React, { useState } from 'react'
import { ActionButtons, AddButton, BackButton, DeleteActionButton, PageDescription, PageWraper } from '../../../Components/Helper'
import ViewHeader from '../../../Components/ViewHeader'
import { Input, LoadingButtonText } from '../../../Components/Form'
import { useForm } from '@inertiajs/react'
import { Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import { convertToDate, responseHandler } from '../../../config/utils'
import { useQueryClient } from '@tanstack/react-query'
import { DeleteConfirmationModel } from '../../../Components/Models'

const View = ({packaging}) => {

    const [removeBatch, setRemoveBatch] = useState(null)

    return (
        <PageWraper>
            <BackButton href={'../'}/>
            <ViewHeader title={packaging.package_name}>
                <PageDescription>{packaging.recipe.recipe_name} | {packaging.unit_size} {packaging.measurement.value} | {packaging.units} unit(s)</PageDescription>
            </ViewHeader>
            <div className="py-3">
                {
                    packaging.status == 1 &&
                    <AddBatchForm itemId={packaging.id}/>
                }
                <Table
                    name='package-batches-table'
                    url={route('packaging.pack.batch.table', {packageId : packaging.id})}
                    columns={[
                        {label : "Batch"},
                        {label : "Qty"},
                        {label : "Manufacturing Date"},
                        {label : "Expiry Date"},
                        {label : "Action"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.batch.batch_name}</td>
                        <td>{row.qty_utilized} {row.batch.production.order.ordered_product.measurement.value}</td>
                        <td>{convertToDate(row.batch.ended_at)} </td>
                        <td>{convertToDate(new Date(new Date(row.batch.ended_at).setMonth(new Date(row.batch.ended_at).getMonth() + row.batch.production.order.ordered_product.lifespan) ))} </td>
                        <td>
                            {
                                packaging.status == 1 &&
                                <ActionButtons>
                                    <DeleteActionButton onClick={() => setRemoveBatch(row.id)}/>
                                </ActionButtons>    
                            }
                        </td>
                    </>}
                />
            </div>

            {
                removeBatch &&
                <ConfirmRemoveBatch hideModel={() => setRemoveBatch(null)} itemBatchId={removeBatch}/>
            }
        </PageWraper>
    )
}

const ConfirmRemoveBatch = ({itemBatchId, hideModel = () => {}}) => {
    const { delete : removePackgeBatch, processing } = useForm({
        id : itemBatchId
    })
    const queryClient = useQueryClient()

    const deleteItem = () => {
        removePackgeBatch(route('packaging.pack.batch.delete'), responseHandler(hideModel, ['package-batches-table'], queryClient))
    }

    return <DeleteConfirmationModel
        hideModel={hideModel}
        onConfirm={deleteItem}
        processing={processing}
    />
}

const AddBatchForm = ({itemId}) => {
    const { post, data, setData, processing, reset } = useForm({
        item_id : itemId,
        batch_id : "",
        qty : "",
    })
    const queryClient = useQueryClient()

    const addBatch = () => {
        post(route('packaging.pack.batch.add'), responseHandler(reset, ['package-batches-table'], queryClient))
    }

    return <div className='py-5'>
        <div className="grid grid-cols-5 gap-3">
            <Input label={'Batch'} value={data.batch_id} onChange={e => setData("batch_id", e.target.value)} className={'col-span-2 mb-0'}/>
            <Input label={'Qty'} value={data.qty} onChange={e => setData("qty", e.target.value)} className={'col-span-2 mb-0'}/>
            <div className="flex items-center justify-end">
                <AddButton onClick={addBatch}>{processing ? <LoadingButtonText>Processing...</LoadingButtonText> : "Add Batch"}</AddButton>
            </div>
        </div>
    </div>
}

export default View