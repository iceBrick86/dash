import React, { useState } from 'react'
import { ActionButtons, BackButton, PageDescription, PageHeading, PageWraper, ViewActionButton } from '../../../Components/Helper'
import Card from '../../../Components/Card'
import { Table } from '../../../Components/Table'
import { Button, ConfirmButton, Input } from '../../../Components/Form'
import { convertToDate, showErrors } from '../../../config/utils'
import Model, { ConfirmationModel, ModelFooter } from '../../../Components/Models'
import { route } from 'ziggy-js'
import { useForm } from '@inertiajs/react'
import toast from 'react-hot-toast'

const Confirm = ({order}) => {
    return (
        <PageWraper className={'lg:w-3/4'}>
            <BackButton href={'../'}/>
            <div className='my-5'>
                <PageHeading>Request Materials</PageHeading>
                <PageDescription>Request material to for production</PageDescription>
            </div>
            <OrderDetailsCard order={order}/>
            <OrderRecipeCard order={order}/>
        </PageWraper>
    )
}

const OrderDetailsCard = ({order}) => {
    return <Card title={<span>Order Details</span>}>
        <div className="flex py-2">
            <table className='min-w-100 text-sm'>
                <tbody>
                    <tr>
                        <td className='text-gray-400 font-semibold'>Qty</td>
                        <td>{order.qty}</td>
                    </tr>
                    <tr>
                        <td className='text-gray-400 font-semibold'>Expected Delivery</td>
                        <td>{convertToDate(order.delivery_date)}</td>
                    </tr>
                </tbody>
            </table>
            <table className='min-w-100 text-sm'>
                <tbody>
                    <tr>
                        <td className='text-gray-400 font-semibold'>Produced </td>
                        <td>{order.qty}</td>
                    </tr>
                    <tr>
                        <td className='text-gray-400 font-semibold'>Pending</td>
                        <td>{convertToDate(order.delivery_date)}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </Card>
}

export const OrderRecipeCard = ({order}) => {

    const [qty, setQty] = useState(order.qty)
    const [releaseRequest, setReleaseRequest] = useState(false)
    const [showMaterialRequestHistory, setShowMaterialRequestHistory] = useState(null)

    return  <>
        <Card title={<span className='text-sm'>Recipe : <span className='text-gray-500'>{order.ordered_product.recipe_name}</span> | <span className='text-gray-500'>{order.ordered_product.name}</span></span>}>
            <div className="my-5">
                <Input value={qty} onChange={e => setQty(e.target.value)} label={'Production Qty'}/>
            </div>
            <table className='table w-full'>
                <thead>
                    <tr>
                        <th>Material</th>
                        <th>Percentage</th>
                        <th>Qty Calculated</th>
                        <th>Stock</th>
                        <th>Stock Requested</th>
                        <th>Stock Available</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        order.ordered_product?.bom?.map(row => <tr key={row.id}>
                            <td>{row.material?.name}</td>
                            <td>{row.percentage}</td>
                            <td>{(qty * row.percentage) / 100}</td>
                            <td>{row.material?.total_available_stock}</td>
                            <td>{row.material?.total_request_qty}</td>
                            <td>{row.material?.total_available_stock - row.material?.total_request_qty}</td>
                            <td>
                                <ActionButtons>
                                    <ViewActionButton onClick={() => setShowMaterialRequestHistory(row.material?.id)}/>
                                </ActionButtons>
                            </td>
                        </tr>)
                    }
                </tbody>
            </table>

            {
                showMaterialRequestHistory &&
                <ShowMaterialOrderHistory materialId={showMaterialRequestHistory} hideModel={() => setShowMaterialRequestHistory(null)}/>
            }
        </Card>
        <div className='flex items-center justify-end'>
            <Button className={'text-sm px-4'} onClick={() => setReleaseRequest(true)}>Release Materials</Button>
        </div>
        {
            releaseRequest &&
            <StartProductionModel order={order} qty={qty} hideModel={() => setReleaseRequest(false)}/>
        }
    </>
}

const ShowMaterialOrderHistory = ({materialId, hideModel = () => {}}) => {
    return <Model title='Material Request History' hideModel={hideModel}>
        <div className="mt-5">
            <Table
                url={route('production.assigned.material.view', {materialId})}
                columns={[
                    {label : "Production Manager"},
                    {label : "Stock Requested"},
                    {label : "Material"},
                    {label : "Requsted Date"},
                ]}
            />
        </div>
        <ModelFooter 
            onCancel={hideModel}
            onConfirm={hideModel}
        />
    </Model>
}

const StartProductionModel = ({qty, order, hideModel}) => {

    const { post, processing } = useForm({
        orderId : order.id,
        qty : qty
    })

    const handleSubmit = (e) => {
        e.preventDefault()

        post(route('production.assigned.start'), {
            onError : err => showErrors(err),
            onSuccess : page => {
                toast.success(page.props.flash?.success || "Success")
                hideModel()
            }
        })
    }

    return <ConfirmationModel
        hideModel={hideModel}
        message={
            <>
                <small className='text-primary'>Release request for materials for Qty : {qty}</small><br />
                Once you confirm the material release A release request for material will be generated add will be added to a newly created production lot (for first iteration).
            </>
        }
        onConfirm={handleSubmit}
        processing={processing}
    />
}

export default Confirm