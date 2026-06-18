import React, { useRef, useState } from 'react'
import { ActionButtons, AddButton, DeleteActionButton, DependentSelectBox, EditActionButton, PageDescription, PageHeading, PageWraper, ViewActionButton } from '../../../Components/Helper'
import { Table } from '../../../Components/Table'
import Model, { ConfirmationModel, ModelFooter } from '../../../Components/Models'
import { ConfirmButton, Input, LoadingButtonText } from '../../../Components/Form'
import { useForm } from '@inertiajs/react'
import { route } from 'ziggy-js'
import { convertToDate, handleMutationError, queryResponseHandler, responseHandler } from '../../../config/utils'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ActiveStatus, CompletedStatus, DeletedStatus, DisabledStatus, ProgressStatus, SecondaryStatus } from '../../../Components/Status'
import axios from 'axios'

const Main = () => {

    const [showAddOrderModel, setShowAddOrderModel] = useState(false)
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [selectedOrderToEdit, setSelectedOrderToEdit] = useState(null)
    const action = useRef(null)
    const queryClient = useQueryClient()

    const { mutate : deleteOrder } = useMutation({
        mutationFn : (payload) => axios.delete(route('production.order.delete', payload)),
        onSuccess : (res) => queryResponseHandler(res, () => setShowAddRecipeModel(false), 'recipe-table', queryClient),
        onError : err => handleMutationError(err)
    })

    return (
        <PageWraper>
            <div>
                <PageHeading>Order</PageHeading>
                <PageDescription>Manage all you production orders here</PageDescription>
            </div>
            <div className="flex items-center justify-end my-3">
                <AddButton onClick={() => setShowAddOrderModel(true)}>Add Order</AddButton>
            </div>
            <Table
                name='production-order-table'
                url={route('production.get.order')}
                columns={[
                    {label : "Order"},
                    {label : "OFN"},
                    {label : "Product"},
                    {label : "Qty"},
                    {label : "Produced"},
                    {label : "Pending"},
                    {label : "Delivery"},
                    {label : "Status"},
                    {label : "Action"},
                ]}
                renderer={(row) => <>
                    <td>{row.id}</td>
                    <td>{row.order_form_number}</td>
                    <td>{row.recipe_id}</td>
                    <td>{row.qty}</td>
                    <td>{row.qty}</td>
                    <td>{row.qty}</td>
                    <td>{convertToDate(row.delivery_date)}</td>
                    <td>
                        {row.status === 1 &&
                            <SecondaryStatus>Assigned</SecondaryStatus>}
                        {row.status === 2 &&
                            row.verified === 0 ?
                                <DisabledStatus>Verification</DisabledStatus>
                            : <>
                            {row.status === 2 &&
                                <ProgressStatus>In Production</ProgressStatus>}
                            {row.status === 3 &&
                                <DeletedStatus>Rejected</DeletedStatus>} 
                            {row.status === 4 &&
                                <CompletedStatus>Completed</CompletedStatus>}  
                            </>
                            
                        }
                    </td>
                    <td>
                        <ActionButtons>
                            {
                                (row.status == 1) &&
                                <ConfirmButton onClick={() => {
                                    action.current = "start-production"    
                                    setSelectedOrder(row.id)
                                }}/>
                            }
                            {
                                row.status === 1 && 
                                <DeleteActionButton onClick={() => deleteOrder({id : row.id})}/>
                            }
                            <ViewActionButton />
                            <EditActionButton onClick={() => {
                                setSelectedOrderToEdit(row)  
                                setShowAddOrderModel(true)
                            }} />
                        </ActionButtons>
                    </td>
                </>}
            />

            {
                showAddOrderModel &&
                <AddOrderModel hideModel={() => {
                    setShowAddOrderModel(false)
                    setSelectedOrderToEdit(null)
                }} order={selectedOrderToEdit}/>
            }

            {
                selectedOrder &&
                <VerificationModel hideModel={() => setSelectedOrder(null)} orderId={selectedOrder} action={action.current} tableKey={'production-order-table'}/>
            }
        </PageWraper>
    )
}

const AddOrderModel = ({hideModel, order}) => {

    const {data, setData, post, processing} = useForm({
        id : order?.id ?? "",
        order_form_number : order?.order_form_number ?? "",
        product : order?.recipe_id ?? "",
        qty : order?.qty ?? "",
        expected_delivery : order?.delivery_date ?? "",
        manager : order?.manager ?? ""
    })
    const queryClient = useQueryClient()
    const handleSubmit = () => {
        if(processing) return;

        post(route('production.order.store'), responseHandler(hideModel, "production-order-table", queryClient))
    }

    return <Model hideModel={hideModel} title='Add Production Order' modelClassName={'w-150'}>
        <div className="my-5">
            <Input id={'order_form_number'} name={'order_form_number'} label={'OFN'} className={'mb-3'} value={data.order_form_number} onChange={e => setData("order_form_number", e.target.value)}/>
            <DependentSelectBox id={'product'} name={'product'} label={'Product'} module={'recipe'} params={{folder : "Production"}} idColumn={'id'} valueColumn={'name'} className={'mb-3'} value={data.product} onChange={e => setData("product", e.target.value)}/>
            <div className="grid grid-cols-3">
                <Input id={'qty'} name={'qty'} label={'qty'} className={'mb-3 col-span-2'} inputComponentClassName={'rounded-r-none'} value={data.qty} onChange={e => setData("qty", e.target.value)}/>
                <Input id={'qty_unit'} name={'qty_unit'} label={'Unit'} className={'mb-3'} inputComponentClassName={'rounded-l-none'}/>
            </div>
            <Input id={'expected_delivery'} name={'expected_delivery'} label={'Expected Delivery'} type='date' className={'mb-3'} value={data.expected_delivery} onChange={e => setData("expected_delivery", e.target.value)}/>
            <DependentSelectBox id={'manager'} name={'manager'} label={'Manager'} module={'user'} idColumn={'id'} valueColumn={'name'} className={'mb-3'} defaultValue={data.manager} value={data.manager} onChange={e => setData("manager", e.target.value)}/>
        </div>
        <ModelFooter
            confirmChildren={
                processing ? <LoadingButtonText>Processing...</LoadingButtonText> : "Confirm"
            }
            onCancel={hideModel}
            onConfirm={handleSubmit}
        />
    </Model>
}

const VerificationModel = ({hideModel = () => {}, orderId, action, tableKey}) => {

    const queryClient = useQueryClient()
    const { mutate : verificationAction, isPending } = useMutation({
        mutationFn : (payload) => {
            return axios.post(route('production.order.start'), payload)
        },
        onSuccess : (res) => queryResponseHandler(res, hideModel, tableKey || '', queryClient),
        onError : err => {
            handleMutationError(err)
            console.log(err);
        }
    })
    

    return <ConfirmationModel
        hideModel={hideModel}
        message={`You want to start the production of this order`}
        onConfirm={() => verificationAction({orderId, action})}
        processing={isPending}
        confirmText={action}
    />  
}

export default Main