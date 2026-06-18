import React, { useState } from 'react'
import { ActionButtons, EditActionButton, PageDescription, PageHeading, PageWraper, ViewActionButton } from '../../../Components/Helper'
import { route } from 'ziggy-js'
import { Table } from '../../../Components/Table'
import { convertToDate, handleMutationError, queryResponseHandler } from '../../../config/utils'
import { ConfirmButton, RejectButton } from '../../../Components/Form'
import { ConfirmationModel } from '../../../Components/Models'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Link } from '@inertiajs/react'

const Assigned = () => {
    const [selectedProductionToReject, setSelectedProductionToReject] = useState(null)

    return (
        <PageWraper>
            <div className='my-5'>
                <PageHeading>Order Assigned</PageHeading>
                <PageDescription>All your orders assigned here</PageDescription>
            </div>

            <Table
                name='order-assigned-table'
                url={route('production.get.assigned')}
                columns={[
                    {label : "Order"},
                    {label : "Product"},
                    {label : "Qty"},
                    {label : "Produced"},
                    {label : "Pending"},
                    {label : "Delivery"},
                    {label : "Action"},
                ]}
                renderer={row => <>
                    <td>{row.order_name}</td>
                    <td>{row.ordered_product?.recipe_name}</td>
                    <td>{row.qty}</td>
                    <td>{row.qty_produced}</td>
                    <td>{row.qty - row.qty_produced}</td>
                    <td>{convertToDate(row.delivery_date)}</td>
                    <td>
                        <ActionButtons>
                            <Link href={route('production.assigned.view', {orderId : row.id})}>
                                <ViewActionButton />
                            </Link>
                            <RejectButton onClick={() => setSelectedProductionToReject(row.id)}/>
                        </ActionButtons>
                    </td>
                </>}
            />
            {
                selectedProductionToReject &&
                <RequestMaterialRelease hideModel={() => setSelectedProductionToReject(null)} selectedOrder={selectedProductionToReject}/>
            }
        </PageWraper>
    )
}

const RequestMaterialRelease = ({hideModel, selectedOrder}) => {
    const queryClient = useQueryClient()
    const {mutate : rejectProduction, isPending} = useMutation({
        mutationFn : (payload) => axios.post(route('production.reject.order'), payload),
        onSuccess : (res) => queryResponseHandler(res, hideModel, 'order-assigned-table', queryClient),
        onError : err => handleMutationError(err)
    })

    return <ConfirmationModel
        message='You want to reject this production. This action will remove you acess from this production.'
        hideModel={hideModel}
        processing={isPending}
        onConfirm={() => rejectProduction({order : selectedOrder})}
        confirmText='Reject Production'
    />
}

export default Assigned