import React, { useEffect, useState } from 'react'
import { ActionButtons, BackButton, DeleteActionButton, DependentSelectBox, EditActionButton, PageDescription, PageWraper, StepForm, ViewActionButton } from '../../../Components/Helper'
import ViewHeader from '../../../Components/ViewHeader'
import Card from '../../../Components/Card';
import { Button, Input, LoadingButtonText, SecondaryButton } from '../../../Components/Form';
import { useForm } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { responseHandler, showErrors } from '../../../config/utils';
import Model, { ConfirmationModel, ModelFooter } from '../../../Components/Models';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';

const View = ({production}) => {    


    return (
        <PageWraper>
            <BackButton href={'../produce'}/>
            <ViewHeader title={`Production : ${production.production_name}`}>
                <PageDescription>Order {production.order.order_name}</PageDescription>
            </ViewHeader>
            <div className='mb-5'>
                <ProductionMessage status={production.status}/>
            </div>
            <ProductionBatches status={production.status} productionId={production.id} batches={production.batches}/>
            <MaterialRequested productionId={production.id} status={production.status} order={production.order} requestedQty={production.qty}/>
        </PageWraper>
    )
}

const ProductionBatches = ({status, productionId, batches}) => {

    const [addBatch, setAddBatch] = useState(false)
    const [selectedBatch, setSelectedBatch] = useState(null)
    const [startTesting, setStartTesting] = useState(false)

    const { delete : removeBatch } = useForm()

    const handleBatchDelete = (batchId) => {
        removeBatch(route('production.batch.delete', {batchId}), responseHandler(() => {}))
    }

    return status < 3 ? <></> :<>
        {
            status === 3 &&
            <div className='my-2 flex items-center justify-between'>    
                <SecondaryButton onClick={() => setStartTesting(true)}>Send for Testing</SecondaryButton>
                <Button className={'text-sm px-4'} onClick={() => setAddBatch(true)}>Add Batch</Button>
            </div>
        }
        <Card className={'py-0'} title={<p className='text-sm text-semibold text-sky-600'>Production Batches</p>}>
            <table className='table w-full'>
                <thead>
                    <tr>
                        <th>Qty</th>
                        <th>Batch</th>
                        <th>From</th>
                        <th>To</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        batches.map(batch => <tr key={batch.id}>
                            <td>{batch.qty}</td>
                            <td>{batch.batch_name}</td>
                            <td>{batch.started_at}</td>
                            <td>{batch.ended_at}</td>
                            <td>
                                <ActionButtons>
                                    <ViewActionButton onClick={() => setSelectedBatch({batch, view : true})}/>
                                    {
                                        status == 3 &&
                                        <>
                                            <EditActionButton onClick={() => setSelectedBatch({batch, edit : true})}/>
                                            <DeleteActionButton onClick={() => handleBatchDelete(batch.id)}/>
                                        </>
                                    }
                                </ActionButtons>
                            </td>
                        </tr>)
                    }
                </tbody>
            </table>
        </Card>
        {
            (addBatch || selectedBatch?.edit) &&
            <AddBatchForm productionId={productionId} hideModel={() => {
                setAddBatch(false)
                setSelectedBatch(null)
            }} batch={selectedBatch?.batch}/>
        }
        {
            selectedBatch?.view &&
            <ViewBatchMembers batch={selectedBatch?.batch} hideModel={() => setSelectedBatch(null)}/>
        }
        {
            startTesting &&
            <ConfirmSendForTesting productionId={productionId} hideModel={() => setStartTesting(false)}/>
        }
    </>
}

const ConfirmSendForTesting = ({productionId, hideModel = () => {}}) => {

    const {post} = useForm({
        productionId : productionId
    })

    const handleSubmit = () => {
        post(route('production.test.start'), responseHandler(hideModel))
    }

    return <ConfirmationModel
        hideModel={hideModel}
        message={
            <>
                <span>You want to start the testing</span><br />
                <span className='text-indigo-500'>Once you initiate the testing you will not be able to add new batches to this prodiction</span>
            </>
        }
        onConfirm={handleSubmit}
    />
}


const AddBatchForm = ({hideModel = () => {}, productionId, batch}) => {

    const [batchId, setBatchId] = useState(batch?.id)

    const { post, data, setData } = useForm({
        productionId : productionId,
        qty : batch?.qty,
        start_date : batch ? new Date(batch.started_at).toISOString().split('T')[0] : '',
        start_time : batch ? new Date(batch.started_at).toTimeString().slice(0, 5) : '',
        end_date : batch ? new Date(batch.ended_at).toISOString().split('T')[0] : '',
        end_time : batch ? new Date(batch.ended_at).toTimeString().slice(0, 5) : '',
        batchId : batchId
    })

    const handleStepChange = async (step) => {
        return new Promise((resolve) => {
            if (step === 0 && !batchId) {
                post(route('production.batch.add'), {
                    onSuccess: (page) => {
                        setBatchId(page.props.flash.success);
                        resolve(true); // Now the StepForm waits!
                    },
                    onError: () => resolve(false)
                });
            } else {
                resolve(true);
            }
        });
    }

    const handleSubmit = () => {
        hideModel()
    }

    return <Model modelClassName={'w-150'} hideModel={hideModel} title='Add New Batch'>
        <StepForm
            steps={["Batch", "Members"]}
            form={[
                <div className='grid grid-cols-2 gap-3 py-5'>
                    <Input type='number' className={'col-span-2'} label={'Qty'} value={data.qty} onChange={e => setData("qty", e.target.value)}/>
                    <Input type='date' label={'From Date'} value={data.start_date} onChange={e => setData("start_date", e.target.value)}/>
                    <Input type='time' label={'At'} value={data.start_time} onChange={e => setData("start_time", e.target.value)}/>
                    <Input type='date' label={'To Date'} value={data.end_date} onChange={e => setData("end_date", e.target.value)}/>
                    <Input type='time' label={'At'} value={data.end_time} onChange={e => setData("end_time", e.target.value)}/>
                </div>,
                <BatchMembers batchId={batchId}/>
            ]}
            onChange={handleStepChange}
            modelFooter={true}
            hideModel={hideModel}
            submitForm={handleSubmit}
        />
    </Model>
}

const ViewBatchMembers = ({batch, hideModel = () => {}}) => {
    return <Model title='Batch members' hideModel={hideModel}>
        <div className='w-100 py-5'>
            <BatchMembers batchId={batch?.id} view={true}/>
        </div>
        <ModelFooter
            showConfirmButton={false}
            onCancel={hideModel}
            cancelChildren='Close'
        />
    </Model>
}

const BatchMembers = ({batchId, view = false}) => {
    const {post, data, setData, reset} = useForm({
        batchId : batchId,
        accountId : ""
    })

    const { data : members = [] } = useQuery({
        queryKey : ['production-batches', batchId],
        queryFn : () => axios.get(route('production.batch.members', {batchId})).then(res => res.data),
        enabled : !!batchId
    })

    const queryClient = useQueryClient()

    const handleAddMember = () => {
        post(route('production.batch.memners.add'), responseHandler(() => {
            reset("accountId")
        }, ['production-batches'], queryClient))
    }

    const removeMember = (memberId) => {
        post(route('production.batch.memners.remove', {memberId}), responseHandler(() => {}, ['production-batches'], queryClient))
    }

    useEffect(() => {
        if (batchId) {
            setData("batchId", batchId);
        }
    }, [batchId])

    return <>
        {
            view ||
            <div className="grid grid-cols-4 py-3">
                <DependentSelectBox
                    className={'col-span-3'}
                    label={'Select Memeber'}
                    module={'user'}
                    defaultValue={'Select'}
                    idColumn={'id'}
                    valueColumn={['name', 'email']}
                    onChange={e => setData("accountId", e.target.value)}
                    value={data.accountId}
                />
                <div className='flex items-center justify-end'>
                    <Button onClick={handleAddMember} className={'text-sm px-4'}>Add Member</Button>
                </div>
            </div>
        }
        <table className='table w-full'>
            <thead>
                <tr>
                    <th></th>
                    <th>Name</th>
                    <th>Role</th>
                    {
                        view ||
                        <th>Action</th>
                    }
                </tr>
            </thead>
            <tbody>
                {
                    members.map(member => {
                        return <tr key={member.id}>
                            <td></td>
                            <td>{member.name}</td>
                            <td>{member.roles[0]?.slug}</td>
                            {
                                view ||
                                <td>
                                    <ActionButtons>
                                        <DeleteActionButton onClick={() => removeMember(member.id)}/>
                                    </ActionButtons>
                                </td>
                            }
                        </tr>
                    })
                }
            </tbody>
        </table>
    </>
}

const MaterialRequested = ({productionId, status, order, requestedQty}) => {

    const { post, processing } = useForm({
        productionId : productionId
    })

    const handleStartProduction = () => {
        post(route('production.material.received'), responseHandler(() => {}))
    }

    return <>
        {
            status === 2 &&
            <div className='my-3 flex items-center justify-end'>
                
                <Button onClick={handleStartProduction} className={'text-sm px-4'}>{processing ? <LoadingButtonText>Processing</LoadingButtonText> : "Start Production"}</Button>
            </div>
        }
        <Card title={<span className='text-sm'>Recipe : <span className='text-gray-500'>{order.ordered_product.recipe_name}</span> | <span className='text-gray-500'>{order.ordered_product.name}</span></span>}>
            <table className='table w-full'>
                <thead>
                    <tr>
                        <th>Material</th>
                        <th>Percent</th>
                        <th>Qty Requested</th>
                        <th>Stock Released</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        order.ordered_product?.bom?.map(row => <tr key={row.id}>
                            <td>{row.material?.name}</td>
                            <td>{row.percentage}</td>
                            <td>{(requestedQty * row.percentage) / 100}</td>
                            <td>{}</td>
                        </tr>)
                    }
                </tbody>
            </table>
        </Card>
    </>
}

const ProductionMessage = ({status}) => {
    switch (status) {
        case 1:
            return <div className='p-2 rounded-lg border border-amber-200 text-amber-500 bg-amber-100'>
                <p className='text-xs'>Materials for this production has not yet been released. Cannot start the production.</p>
            </div>
        case 2:
            return <MessageWraper className={'border-sky-200 text-sky-600 bg-sky-100'}>
                Material Issued for this production lot. Once materials arrive click on start production to confirm.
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