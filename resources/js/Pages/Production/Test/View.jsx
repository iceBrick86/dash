import React, { useEffect, useState } from 'react'
import { ActionButtons, BackButton, PageDescription, PageWraper, ViewActionButton } from '../../../Components/Helper'
import ViewHeader from '../../../Components/ViewHeader'
import { Button, Input, LoadingButtonText, Select, Textarea } from '../../../Components/Form'
import { Table } from '../../../Components/Table'
import { ActiveStatus, DeletedStatus, DisabledStatus } from '../../../Components/Status'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from '@inertiajs/react'
import axios from 'axios'
import { responseHandler } from '../../../config/utils'
import Model, { ConfirmationModel, ModelFooter } from '../../../Components/Models'

const View = ({testJob}) => {

    const [selectedTest, setSelectedTest] = useState(null)
    const [showTestCompleteCofirmationModel, setShowTestCompleteCofirmationModel] = useState(false)

    return (
        <PageWraper>
            <BackButton href={'../'}/>
            <ViewHeader title={testJob.production?.production_name}>
                <PageDescription>{testJob.status == 1 ? "Testing" : testJob.status == 2 ? "Passed" : "Failed"}</PageDescription>
            </ViewHeader>

            {
                testJob.status === 1 &&
                <div className="my-3">
                    <div className="flex items-center justify-end">
                        <Button className={'text-sm px-4'} onClick={() => setShowTestCompleteCofirmationModel(true)}>Test Completed</Button>
                    </div>
                </div>
            }

            <Table
                name='production-test-table'
                url={route('production.get.test')}
                params={[{recipe_id : testJob.production?.order?.recipe_id}]}
                columns={[
                    {label : "Test Type"},
                    {label : "Test Name"},
                    {label : "Attachments"},
                    {label : "Status"},
                    {label : "Action"},
                ]}
                toolbar={(selectedTestIds) => {
                    if(selectedTestIds.length == 1){
                        return <SecondaryButton className={'text-sm'} onClick={() => setSelectedTest(selectedTestIds[0])}>Submit Test</SecondaryButton>
                    }
                }}
                renderer={(row) => <>
                    <td>{row.test_type}</td>
                    <td>{row.test_name}</td>
                    <td>{row.attachments ?? "-"}</td>
                    <td>{
                        row.results[0] ?
                            row.results[0].test_result === "Pass" ? 
                                <ActiveStatus>Pass</ActiveStatus>    
                            :   <DeletedStatus>Failed</DeletedStatus>
                        : <DisabledStatus>Pending</DisabledStatus>
                    }</td>
                    <td>
                        <ActionButtons>
                            <ViewActionButton onClick={() => setSelectedTest(row)}/>
                        </ActionButtons>
                    </td>
                </>}
            />
            {
                selectedTest &&
                <SubmitTestModel jobId={testJob.id} test={selectedTest} productionId={testJob.production?.id} hideModel={() => setSelectedTest(null)}/>
            }
            {
                showTestCompleteCofirmationModel &&
                <TestCompleteConfirmationModel jobId={testJob.id} hideModel={() => setShowTestCompleteCofirmationModel(false)}/>
            }
        </PageWraper>
    )
}

const TestCompleteConfirmationModel = ({hideModel, jobId}) => {

    const {post, processing} = useForm({
        job_id : jobId
    })

    const handleSubmit = () => {
        if(processing)
            return

        post(route('production.test.complete'), responseHandler(hideModel))
    }

    return <ConfirmationModel
        onConfirm={handleSubmit}
        onCancel={hideModel}
        processing={processing}
        message='You want mark this job as complete, you will not be able to revert this action.' hideModel={hideModel}/>
}

const SubmitTestModel = ({jobId, test, productionId, hideModel = () => {}}) => {
    const attachments = JSON.parse(test.attachments ?? "[]") ?? []
    const queryClient = useQueryClient()
    
    const {data : result = {}, isPending} = useQuery({
        queryKey : ["fetch-test-result", productionId, test],
        queryFn : () => axios.get(route('production.get.test.result', { testId : test.id, productionId, jobId })).then(res => res.data),
        enabled : !!productionId
    })


    const {data, setData, post, processing} = useForm({
        result_id : "",
        test_id : test.id,
        production_lot_id : productionId,
        test_value : "",
        test_result : "",
        test_type : test.test_type,
        attachments : {},
        remark : "",
        uploaded_attachmets : []
    })


    const handleAttachmentUpload = (e, attachment) => {
        if(e.target.files[0]){
            let prevAttachments = data.attachments
            prevAttachments = {...prevAttachments, [attachment] : e.target.files[0]}
            setData("attachments", prevAttachments)

            console.log(prevAttachments);
            
        }
    }

    const handleSubmit = () => {
        if(processing)
            return
        post(route('production.test.submit'), responseHandler(hideModel, ['production-test-table'], queryClient))
    }

    useEffect(() => {
        setData("result_id", result?.id)
        setData("test_value", result?.test_value)
        setData("test_result", result?.test_result ?? "Fail")
        setData("uploaded_attachmets", JSON.parse(result?.uploaded_attachmets || "{}"))
        setData("attachments", result?.attachments ?? [])
        setData("remark", result?.remark)
    }, [isPending])

    
    return <Model title='Submit Test Result' hideModel={hideModel} modelClassName={'w-150'}>
        <div className="py-4">
            <div className="flex gap-2 items-center">
                <p className='text-sm'>{test.test_name}</p>
                <p className='text-[0.6rem] px-2 py-1 border border-gray-300 bg-gray-100 rounded'>{test.test_type}</p>
            </div>
            <p className='text-gray-500 text-sm py-2'>{test.description}</p>
            {
                ["Internal Test", "External Test"].includes(test.test_type) ?
                <>
                    <div className='py-4'>
                        <div className=''>
                            <p className='text-xs'>Sample amount : <span className='text-xs text-amber-500 border border-amber-200 px-2 rounded-full'>{test.sample_qty_per_test} {test.qty_measurment?.value}</span></p>
                            {
                                test.test_type == "External Test" &&
                                <>
                                    <p className="text-xs text-gray-400 mt-5">Test Vender</p>
                                    <div className='py-2 flex gap-2 items-center'>
                                        <div className="size-10 bg-gray-200 rounded-full flex items-center justify-center">
                                            <p className='text-xl font-semibold'>{test.vender?.first_name[0]}</p>
                                        </div>
                                        <div>
                                            <p className='text-sm font-semibold'>{test.vender?.first_name} {test.vender?.last_name}</p>
                                            <p className='text-xs text-gray-500'>{test.vender?.email}</p>
                                        </div>
                                    </div>
                                </>
                            }
                        </div>
                    </div>
                    <Input id={'value'} name={'value'} label={'Test Result'} value={data.test_value} onChange={e => setData("test_value", e.target.value)}/>
                </>
                :
                <Select id={'test_reults'} name={'test-reults'} label={'Pass/Fail'} options={["Fail", "Pass"]} value={data.test_result} onChange={e => setData("test_result", e.target.value)}/>
            }
            <div className='pt-4 grid grid-cols-2 gap-3'>
                {
                    attachments.map((attachment, idx) => (
                        <div key={idx} className='border border-gray-300 h-18 rounded bg-gray-50 p-3'>
                            <p className='font-medium uppercase text-gray-400 text-xs pb-2'>{attachment}</p>
                            <input onChange={e => handleAttachmentUpload(e, attachment)} type="file" className='' />
                        </div>
                    ))
                }
            </div>
            <Textarea id={'remark'} name={'remark'} label={'Remark'} value={data.remark} onChange={e => setData("remark", e.target.value)}/>
        </div>
        <ModelFooter
            confirmChildren={processing ? <LoadingButtonText>Processing...</LoadingButtonText> : "Confirm"}
            onCancel={hideModel}
            onConfirm={handleSubmit}
        />
    </Model>
}

export default View