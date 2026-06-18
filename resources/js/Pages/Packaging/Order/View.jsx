import React, { useState } from 'react'
import { ActionButtons, AddButton, BackButton, DeleteActionButton, DependentSelectBox, EditActionButton, PageDescription, PageWraper } from '../../../Components/Helper'
import ViewHeader from '../../../Components/ViewHeader'
import Model, { DeleteConfirmationModel, ModelFooter } from '../../../Components/Models'
import { useForm } from '@inertiajs/react'
import { Input, LoadingButtonText } from '../../../Components/Form'
import { Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import { useQueryClient } from '@tanstack/react-query'
import { responseHandler } from '../../../config/utils'

const View = ({order}) => {
    const [addItem, setAddItem] = useState(false)
    const [editItem, setEditItem] = useState(null) 
    const [deleteItem, setDeleteItem] = useState(null)

    return (
        <PageWraper>
            <BackButton href={'../'}/>
            <ViewHeader title={order.order_name}>
                <PageDescription>Add items to shipment order</PageDescription>
            </ViewHeader>

            <div className="py-3">
                <OrderMessage status={order.status}/>
            </div>

            <div className='py-3'>
                {
                    order.status === 1 &&
                    <div className='flex items-center justify-end py-3'>
                        <AddButton onClick={() => setAddItem(true)}>Add Item</AddButton>
                    </div>
                }
                <Table
                    name='packaging-order-items-table'
                    url={route('packaging.get.order.items', {orderId : order.id})}
                    columns={[
                        {label : "Product"},
                        {label : "Units"},
                        {label : "Unit Size"},
                        {label : "Action"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.recipe.recipe_name}</td>
                        <td>{row.units}</td>
                        <td>{row.unit_size} {row.measurement.value}</td>
                        <td>
                            <ActionButtons>
                                {
                                    order.status == 1 &&
                                    <>
                                        <DeleteActionButton onClick={() => setDeleteItem(row.id)}/>
                                        <EditActionButton onClick={() => setEditItem(row)}/>
                                    </>
                                }
                            </ActionButtons>
                        </td>
                    </>}
                />
            </div>

            {
                addItem &&
                <ItemForm hideModel={() => setAddItem(false)} orderId={order.id}/>
            }
            {
                editItem &&
                <ItemForm hideModel={() => setEditItem(null)} orderId={order.id} item={editItem}/>
            }
            {
                deleteItem &&
                <DeleteItemConfirmation hideModel={() => setDeleteItem(null)} orderItemId={deleteItem}/>
            }
        </PageWraper>
    )
}

const DeleteItemConfirmation = ({hideModel = () => {}, orderItemId}) => {
    const { delete : removeItem, processing } = useForm({
        order_item_id : orderItemId
    })
    const queryClient = useQueryClient()

    return <DeleteConfirmationModel 
        hideModel={hideModel}
        processing={processing}
        message='You want to remove this product from order'
        onConfirm={() => removeItem(route('packaging.order.item.delete'), responseHandler(hideModel, ['packaging-order-items-table'], queryClient))}
    />
}

const ItemForm = ({hideModel = () => {}, orderId, item}) => {
    const {post, data, setData, processing} = useForm({
        order_id : orderId,
        product : item?.recipe_id ?? "",
        units : item?.units ?? 1,
        unit_size : item?.unit_size ?? "",
        shipment_order_item_id : item?.id ?? ""
    })
    const queryClient = useQueryClient()

    const addItem = () => {
        post(route('packaging.order.item.add'), responseHandler(hideModel, ['packaging-order-items-table'], queryClient))
    }

    return <Model title='Item Form' hideModel={hideModel}>
        <div className="py-3">
            <DependentSelectBox
                label={'BOM ID'}
                module={'recipe'}
                params={{folder : "Production"}}
                idColumn={'id'}
                valueColumn={['recipe_name', 'name']}
                onChange={e => setData("product", e.target.value)}
                value={data.product}
                className={'mb-3'}
            />
            <Input 
                label={'Units'}
                value={data.units}
                onChange={e => setData("units", e.target.value)}
                className={'mb-3'}
            />
            <Input 
                label={'Unit Size'}
                value={data.unit_size}
                onChange={e => setData("unit_size", e.target.value)}
                className={'mb-3'}
            />
        </div>
        <ModelFooter 
            onCancel={hideModel}
            onConfirm={addItem}
            confirmChildren={processing ? <LoadingButtonText>Processing...</LoadingButtonText> : item ? 'Update' : 'Add Item'}
        />
    </Model>
}

const OrderMessage = ({status}) => {
    switch (status) {
        case 1:
            return <div className='p-2 rounded-lg border border-amber-200 text-amber-500 bg-amber-100'>
                <p className='text-xs'>Add products to this shipment order</p>
            </div>
        case 2:
            return <MessageWraper className={'border-sky-200 text-sky-600 bg-sky-100'}>
                Packaging has been requested. Stocks are being allocated to this shipment order.
            </MessageWraper>
        case 3:
            return <MessageWraper className={'border-indigo-200 text-indigo-600 bg-indigo-100'}>
                Production is started add batches as soon as you are done producing batch. Make sure to add member involved in production for each batch adding. Production owner will automatically be added by the system and cannot be removed. <br />
                <span>Once Production is completed send the production for testing. Once testing is started you will not be able to add new batches. Make sure to start testing only after you are done producing.</span>
            </MessageWraper>
        case 4:
            return <div className='p-2 rounded-lg border border-amber-200 text-amber-500 bg-amber-100'>
                <p className='text-xs'>Production testing is in progress please wait for test results.</p>
            </div>
        case 5:
            return <div className='p-2 rounded-lg border border-green-200 text-green-500 bg-green-100'>
                <p className='text-xs'>Production test completed and all batched have passed the testing.</p>
            </div>
        case 6:
            return <div className='p-2 rounded-lg border border-red-200 text-red-500 bg-red-100'>
                <p className='text-xs'>Production testing result indicates test failed.</p>
            </div>
        default:
            return <div className='p-2 rounded-lg border border-gray-200 text-gray-500 bg-gray-100'>
                <p className='text-xs'>Not able to get status of production</p>
            </div>
    }
}

const MessageWraper = ({className, children}) => {
    return <div className={`p-2 rounded-lg border ${className}`}>
        <p className='text-xs'>{children}</p>
    </div>
}

export default View