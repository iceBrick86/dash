import React, { useState } from 'react'
import { ActiveStatus, DisabledStatus } from '../../../Components/Status'
import Card, { CardTable } from '../../../Components/Card'
import { BackButton, EditActionButton, StepForm } from '../../../Components/Helper'
import Model, { ModelFooter } from '../../../Components/Models'
import { useQueryClient } from '@tanstack/react-query'
import RenderCustomFields, { AppendCustomFields } from '../../../Components/CustomField'
import { useForm } from '@inertiajs/react'
import { responseHandler } from '../../../config/utils'
import { route } from 'ziggy-js'
import { Button, Input, Select } from '../../../Components/Form'
import { HugeiconsIcon } from '@hugeicons/react'
import { Edit04Icon } from '@hugeicons/core-free-icons'

const View = ({vender, fields}) => {

    const [editVender, setEditVender] = useState(false)
    const [editCertificates, setEditCertificates] = useState(false)

    return (
        <div className='col-span-12 flex items-center justify-center'>
            <div className="w-[95%] lg:w-[70%]">
                <BackButton href={'../'}/>
                <div className="flex items-center justify-between">
                    <div className="flex gap-3 my-5">
                        <div className="size-15">
                            <div className="w-full h-full bg-gray-200 flex items-center justify-center text-3xl font-semibold rounded-2xl">
                                {vender.first_name[0]}
                            </div>
                        </div>
                        <div className='flex flex-col items-start justify-center gap-0.5'>
                            <h3 className="text-xl font-semibold">{vender.first_name} {vender.last_name}</h3>
                            <div className="flex gap-3 items-center">
                                <p className='text-sm capitalize text-gray-600'>{vender.type}</p>
                                {
                                    vender.status === 1 ? 
                                        <ActiveStatus />
                                    : <DisabledStatus />
                                }
                            </div>
                        </div>
                    </div>
                    <Button className={'flex text-sm gap-2 items-center'} onClick={() => setEditVender(true)}>
                        <HugeiconsIcon icon={Edit04Icon} size={14} className='text-white'/>
                        Edit Vender
                    </Button>
                </div>
                <div className="grid grid-cols-3 gap-x-8">
                    <div className='flex flex-col gap-y-5'>
                        <Card title={'Contact Info'}>
                            <CardTable
                                row={[
                                    ["EMail", vender.email],
                                    ["Phone", vender.phone],
                                ]}
                            />
                        </Card>
                        <Card title={<span className='flex items-center justify-between'>
                            <span>Certificates</span>
                            <EditActionButton onClick={() => setEditCertificates(true)}/>
                        </span>}>
                            
                        </Card>
                    </div>
                    <div>
                        <h4 className='text-lg font-semibold text-gray-700'>Recent History</h4>
                    </div>
                </div>
            </div>

            {
                editVender &&
                <EditVenderModel hideModel={() => setEditVender(false)} venderInfo={vender} fields={fields}/>
            }

            {
                editCertificates &&
                <EditCertificatesModel hideModel={() => setEditCertificates(false)} certificateFields={fields.certificates} venderId={vender.id}/>
            }
        </div>
    )
}

const EditVenderModel = ({hideModel = () => {}, venderInfo, fields}) => {
    const queryClient = useQueryClient()
    const inititalData = AppendCustomFields({
        first_name : venderInfo.first_name ?? "",
        last_name : venderInfo.last_name ?? "",
        type : venderInfo.type ?? "supplier",
        photo : "",
        email : venderInfo.email ?? "",
        phone : venderInfo.phone ?? "",
        id : venderInfo.id
    }, [...fields.contact, ...fields.info])

    const {data, processing, setData, post} = useForm(inititalData)

    function handleSubmit() {
        post(route('warehouse.vender.store'), responseHandler(hideModel, 'venders', queryClient ,'Vender data updated successfully'))
    }
    
    return <Model hideModel={hideModel} title='Edit Verder'>
        <StepForm
            steps={[
                "Personal Details",
                "Contact Information",
            ]}
            form={[
                <div className="grid grid-cols-2 gap-x-3 gap-y-5 py-3">
                    <Select className={'m-0 col-span-2'} id={'type'} name={'type'} label={'Vender Type'} options={[{ id : "supplier", value : "Supplier" }, { id : "test", value : "Test Vender" }]} value={data.type} onChange={e => setData("type", e.target.value)}/>
                    <Input className={'m-0'} id={'first_name'} name={'first_name'} label={'First name'} required={true} value={data.first_name} onChange={e => setData("first_name", e.target.value)}/>
                    <Input className={'m-0'} id={'last_name'} name={'last_name'} label={'Last name'} required={true} value={data.last_name} onChange={e => setData("last_name", e.target.value)}/>
                    <Input className={'m-0'} id={'photo'} name={'photo'} label={'Profile Pic'} onChange={e => setData("photo", e.target.files[0])}/>
                    <RenderCustomFields subModule='Personal Details' customFields={fields.info} data={data} setData={setData}/>
                </div>,
                <div className="grid grid-cols-2 gap-x-3 gap-y-5 py-3">
                    <Input className={'m-0'} id={'email'} name={'email'} label={'Email'} required={true} value={data.email} onChange={e => setData("email", e.target.value)}/>
                    <Input className={'m-0'} id={'phone'} name={'phone'} label={'Phone No.'} required={true} value={data.phone} onChange={e => setData("phone", e.target.value)}/>
                    <RenderCustomFields subModule='Contact Information' customFields={fields.contact} data={data} setData={setData}/>
                </div>
            ]}
            processing={processing}
            modelFooter={true}
            hideModel={hideModel}
            submitForm={handleSubmit}
        />
    </Model>
}

const EditCertificatesModel = ({hideModel = () => {}, certificateFields, venderId}) => {
    const queryClient = useQueryClient()
    const inititalData = AppendCustomFields({
        'id' : venderId
    }, certificateFields)

    const {data, processing, setData, post} = useForm(inititalData)

    function handleSubmit() {
        post(route('warehouse.vender.edit.certificates'), responseHandler(hideModel, 'venders', queryClient))
    }

    return <Model hideModel={hideModel} title='Edit Certificates'>
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 py-3">
            <RenderCustomFields subModule='Personal Details' customFields={certificateFields} data={data} setData={setData}/>
        </div>

        <ModelFooter
            showCancelButton={true}
            onCancel={hideModel}
            onConfirm={handleSubmit}
        />
    </Model>
}

export default View