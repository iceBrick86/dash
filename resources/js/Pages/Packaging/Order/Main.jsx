import React, { useState } from 'react'
import { ActionButtons, AddButton, DeleteActionButton, EditActionButton, PageDescription, PageHeading, PageWraper, ViewActionButton } from '../../../Components/Helper'
import { Table } from '../../../Components/Table'
import { Link, useForm } from '@inertiajs/react'
import Model, { ConfirmationModel, DeleteConfirmationModel, ModelFooter } from '../../../Components/Models'
import { ConfirmButton, Input, LoadingButtonText } from '../../../Components/Form'
import { responseHandler } from '../../../config/utils'
import { route } from 'ziggy-js'
import { useQueryClient } from '@tanstack/react-query'

const Main = () => {

    const [addOrder, setAddOrder] = useState(false)
    const [confirmOrder, setConfirmOrder] = useState(null)
    const [selectorder, setSelectOrder] = useState(null)
    const [deleteOrder, setDeleteOrder] = useState(null)

    return (
        <PageWraper>
            <PageHeading>Shipment Orders</PageHeading>
            <PageDescription>Add and mange all shipment orders from here</PageDescription>
            <div className='py-3'>
                <div className='flex items-center justify-end py-3'>
                    <AddButton onClick={() => setAddOrder(true)}>Add Order</AddButton>
                </div>
                <Table
                    url={route('packaging.order.table')}
                    name='shipment-order-table'
                    columns={[
                        {label : "Order"},
                        {label : "Customer"},
                        {label : "Order Form Number"},
                        {label : "Priority"},
                        {label : "delivery date"},
                        {label : "status"},
                        {label : "Action"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.order_name}</td>
                        <td>{row.customer_name}</td>
                        <td>{row.order_form_number}</td>
                        <td>{row.priority}</td>
                        <td>{row.delivery_date}</td>
                        <td>{row.status}</td>
                        <td>
                            <ActionButtons>
                                {
                                    row.status == 1 &&
                                    <>
                                        <ConfirmButton onClick={() => setConfirmOrder(row.id)}/>
                                        <EditActionButton onClick={() => setSelectOrder(row)}/>
                                        <DeleteActionButton onClick={() => setDeleteOrder(row.id)}/>
                                    </>
                                }
                                <Link href={route('packaging.order.view', {orderId : row.id})}>
                                    <ViewActionButton />
                                </Link>
                            </ActionButtons>
                        </td>
                    </>}
                />
            </div>

            {
                (addOrder || selectorder) &&
                <AddOrder hideModel={() => {
                    setAddOrder(false)
                    setSelectOrder(null)
                }} order={selectorder}/>
            }
            {
                confirmOrder &&
                <ConfirmOrderModel hideModel={() => setConfirmOrder(null)} orderId={confirmOrder}/>
            }
            {
                deleteOrder &&
                <ConfirmDeletion hideModel={() => setDeleteOrder(null)} orderId={deleteOrder}/>
            }
        </PageWraper>
    )
}

const ConfirmOrderModel = ({hideModel = () => {}, orderId}) => {
    const { post, processing } = useForm({
        orderId
    })
    const queryClient = useQueryClient()
    
    const confirmOrder = () => {
        post(route('packaging.order.confirm'), responseHandler(hideModel, ['shipment-order-table'], queryClient))
    }

    return <ConfirmationModel
        message='You want to start the packaging of this shipmet order. Once the packaging starts you will not be able modify this order.'
        processing={processing}
        hideModel={hideModel}
        onConfirm={confirmOrder}
    />    
}

const ConfirmDeletion = ({hideModel = () => {}, orderId}) => {
    const { delete : deleteOrder, processing } = useForm({
        orderId
    })
    const queryClient = useQueryClient()


    return <DeleteConfirmationModel 
        hideModel={hideModel}
        processing={processing}
        message='You want to delete this shipment order. Along with this order all its contents will also be removed.'
        onConfirm={() => deleteOrder(route('packaging.order.delete'), responseHandler(hideModel, ['shipment-order-table'], queryClient))}
    />
}

const AddOrder = ({hideModel = () => {}, order}) => {
    const { post, data, setData, processing } = useForm({
        order_id : order?.id ?? "",
        customer_name : order?.customer_name ?? "",
        priority : order?.priority ?? 1,
        delivery_date : order?.delivery_date ?? "",
        order_form_number : order?.order_form_number ?? ""
    })
    const queryClient = useQueryClient()

    const addOrder = () => {
        post(route('packaging.order.add'), responseHandler(hideModel, ['shipment-order-table'], queryClient))
    }

    return <Model title='Add Shipment Order' hideModel={hideModel}>
        <div className='py-3'>
            <Input label={'Customer'} type='text' value={data.customer_name} onChange={e => setData("customer_name", e.target.value)} className={'mb-3'}/>
            <Input label={'Order Form Number'} type='text' value={data.order_form_number} onChange={e => setData("order_form_number", e.target.value)} className={'mb-3'}/>
            <Input label={'Priority'} type='number' value={data.priority} onChange={e => setData("priority", e.target.value)} className={'mb-3'}/>
            <Input label={'Delivery Date'} type='date' value={data.delivery_date} onChange={e => setData("delivery_date", e.target.value)} className={'mb-3'}/>
        </div>
        <ModelFooter
            onCancel={hideModel}
            confirmChildren={processing ? <LoadingButtonText>Processing...</LoadingButtonText> : order ? 'Update Order' : 'Add Order'}
            onConfirm={addOrder}
        />
    </Model>
}

export default Main