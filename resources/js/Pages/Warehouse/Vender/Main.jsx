import React, { useState } from 'react'
import { Button, Checkbox, Input, SecondaryButton, Select, Textarea } from '../../../Components/Form'
import { HugeiconsIcon } from '@hugeicons/react'
import { Clock01Icon, Mail01Icon, PhoneCall, PlusSignIcon } from '@hugeicons/core-free-icons'
import Model from '../../../Components/Models'
import { Link, useForm } from '@inertiajs/react'
import { ActionButtons, DeleteActionButton, EditActionButton, StepForm, ViewActionButton } from '../../../Components/Helper'
import RenderCustomFields, { AppendCustomFields } from "../../../Components/CustomField"
import { Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import { handleMutationError, responseHandler } from '../../../config/utils'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import toast from 'react-hot-toast'
import { ActiveStatus, DisabledStatus } from '../../../Components/Status'

const Main = ({customFields = []}) => {
    const [showAddVenderModel, setShowAddVenderModel] = useState(false)
    const queryClient = useQueryClient()
    const {mutate : toggleVenderStatus, isPending} = toggleStatus(queryClient)


    return (
        <div className='col-span-12 flex items-center justify-center'>
            <div className="w-[95%] lg:w-[60%]">
                <div className="flex items-center justify-between">
                    <div>
                        <h5 className="text-xl font-semibold text-gray-800">Venders</h5>
                        <p className="text-xs text-gray-500">Manage all test and raw materials vender here.</p>
                    </div>
                    
                </div>
                <div className="flex items-center justify-between my-3">
                    <div className='flex'>

                    </div>
                    <div className="flex gap-3">
                        <Button onClick={() => setShowAddVenderModel(true)} className={'flex gap-2 text-sm items-center px-4'}>
                            <HugeiconsIcon size={14} icon={PlusSignIcon}/> Add Vender
                        </Button>
                    </div>
                </div>
                <Table
                    name='venders'
                    url={route('warehouse.get.vender.data')}
                    columns={[
                        {label : "Name"},
                        {label : "Contact"},
                        {label : "Category"},
                        {label : "Status"},
                        {label : "Action"},
                    ]}
                    toolbar={(selectedIds) => {
                        return selectedIds && <div className='flex gap-2 items-center'>
                            <SecondaryButton onClick={() => toggleVenderStatus(selectedIds)} className={'text-xs px-5'}>{isPending ? "Processing" : "Toggle Status"}</SecondaryButton>
                        </div>
                    }}
                    renderer={(row) => {
                        return <>
                            <td>
                                <div className="flex gap-3">
                                    <div className="size-10 bg-gray-300 rounded-full">

                                    </div>
                                    <div>
                                        <h6 className='text-sm font-medium'>{row.first_name} {row.last_name}</h6>
                                        <p className='flex gap-2 items-center text-xs text-gray-500'>
                                            <HugeiconsIcon size={14} icon={Clock01Icon}/> {new Date(row.created_at).toLocaleString("en-in", {
                                                day : "2-digit",
                                                month : "2-digit",
                                                year : "numeric"
                                            }).replaceAll("/", "-")}
                                        </p>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <h5 className='font-medium flex gap-2 items-center mb-1'>
                                    <HugeiconsIcon size={14} icon={Mail01Icon}/>
                                    <span>{row.email}</span>
                                </h5>
                                <h5 className='font-medium flex gap-2 items-center'>
                                    <HugeiconsIcon size={14} icon={PhoneCall}/>
                                    <span>{row.phone}</span>
                                </h5>
                            </td>
                            <td>
                                <p className='text-center'>{row.type}</p>
                            </td>
                            <td>
                                {
                                    row.status == 1 ?
                                        <ActiveStatus /> : <DisabledStatus />
                                }
                            </td>
                            <td>
                                <ActionButtons>
                                    <DeleteActionButton/>
                                    
                                    <Link href={route('warehouse.vender.view', {id : row.id})}>
                                        <ViewActionButton />
                                    </Link>
                                </ActionButtons>
                            </td>
                        </>
                    }}
                />
            </div>

            {
                showAddVenderModel &&
                <AddVenderModel customFields={customFields} hideModel={() => setShowAddVenderModel(false)}/>
            }
        </div>
    )
}

const AddVenderModel = ({customFields, hideModel = () => {}}) => {
    const queryClient = useQueryClient()
    const inititalData = AppendCustomFields({
        first_name : "",
        last_name : "",
        type : "supplier",
        photo : "",
        email : "",
        phone : ""
    }, customFields)

    const {data, processing, setData, post} = useForm(inititalData)

    function handleSubmit() {
        post(route('warehouse.vender.store'), responseHandler(hideModel, 'venders', queryClient))
    }

    return <Model title='Add new vender' hideModel={hideModel} modelClassName={'w-130'}>
        <StepForm
            steps={[
                "Personal Details",
                "Contact Information",
                "Certificates",
            ]}
            form={[
                <div className="grid grid-cols-2 gap-x-3 gap-y-5 py-3">
                    <Select className={'m-0 col-span-2'} id={'type'} name={'type'} label={'Vender Type'} options={[{ id : "supplier", value : "Supplier" }, { id : "test", value : "Test Vender" }]} value={data.type} onChange={e => setData("type", e.target.value)}/>
                    <Input className={'m-0'} id={'first_name'} name={'first_name'} label={'First name'} required={true} value={data.first_name} onChange={e => setData("first_name", e.target.value)}/>
                    <Input className={'m-0'} id={'last_name'} name={'last_name'} label={'Last name'} required={true} value={data.last_name} onChange={e => setData("last_name", e.target.value)}/>
                    <Input className={'m-0'} id={'photo'} name={'photo'} label={'Profile Pic'} onChange={e => setData("photo", e.target.files[0])}/>
                    <RenderCustomFields subModule='Personal Details' customFields={customFields} data={data} setData={setData}/>
                    
                </div>,
                <div className="grid grid-cols-2 gap-x-3 gap-y-5 py-3">
                    <Input className={'m-0'} id={'email'} name={'email'} label={'Email'} required={true} value={data.email} onChange={e => setData("email", e.target.value)}/>
                    <Input className={'m-0'} id={'phone'} name={'phone'} label={'Phone No.'} required={true} value={data.phone} onChange={e => setData("phone", e.target.value)}/>
                    <RenderCustomFields subModule='Contact Information' customFields={customFields} data={data} setData={setData}/>
                </div>,
                <div className="grid grid-cols-2 gap-x-3 gap-y-5 py-3">
                    <RenderCustomFields subModule='certificates' customFields={customFields} data={data} setData={setData}/>
                </div>
            ]}
            processing={processing}
            modelFooter={true}
            hideModel={hideModel}
            submitForm={handleSubmit}
        />
    </Model>
}

const toggleStatus = (queryClient) => {
    return useMutation({
        mutationFn : (ids) => axios.post(route('warehouse.vender.update.status'), {ids : ids}),
        onSuccess : () => {
            toast.success("Vender(s) status updated successfully")
            queryClient.invalidateQueries({queryKey : ['venders']})
        },
        onError : err => handleMutationError(err)
    })
}


export default Main