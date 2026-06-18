import React, { useState } from 'react'
import { LoadingSpinner, PageHeading } from '../../../Components/Helper'
import { Checkbox, Input, SecondaryButton, Select } from '../../../Components/Form'
import Model, { ModelFooter } from "../../../Components/Models"
import { HugeiconsIcon } from '@hugeicons/react'
import { PlusSignIcon } from '@hugeicons/core-free-icons'
import { useForm } from '@inertiajs/react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { route } from 'ziggy-js'
import toast from 'react-hot-toast'
import { showErrors } from '../../../config/utils'
import { Table } from '../../../Components/Table'

const Main = () => {
    const [showAddFieldModel, setShowAddFieldModel] = useState(false)
    const [modelProps, setModelProps] = useState(null)
    const forms = [
        {
            title : "Vender form",
            module : "warehouse_vender_form",
            subModules : [
                {
                    id : "personal_details",
                    value : "Personal Details"
                },
                {
                    id : "contact_information",
                    value : "Contact Information"
                },
                {
                    id : "certificates",
                    value : "Certificates"
                }
            ]
        },
        {
            title : "Raw Materials Form",
            module : "warehouse_raw_material_form",
            subModules : [
                {
                    id : "info",
                    value : "Info"
                },
                {
                    id : "metrics",
                    value : "Metrics"
                },
                {
                    id : "certificates",
                    value : "Certificates"
                },
            ]
        }
    ]

    return (
        <div className='col-span-12 grid grid-cols-3 gap-5'>
            <div className="col-span-3 mb-5">
                <PageHeading>Custom Fields</PageHeading>
            </div>
            {
                forms.map(form => {
                    return <div className='bg-white rounded-lg border border-gray-300'>
                        <div className="py-2 px-3 flex items-center justify-between rounded-t-lg">
                            <p className='text-sm pl-2 border-l-4 border-green-400'>{form.title}</p>
                            <SecondaryButton onClick={() => {
                                setModelProps({
                                    title : form.title,
                                    module : form.module,
                                    subModules : form.subModules,
                                    hideModel : () => setShowAddFieldModel(false)
                                })
                                setShowAddFieldModel(true)
                            }} className={'text-xs flex items-center gap-1'}>
                                <HugeiconsIcon size={12} icon={PlusSignIcon}/> Add
                            </SecondaryButton>
                        </div>
                        <Table
                            name={form.module}
                            columns={[
                                { label : "Sub Module" },
                                { label : "Field" }
                            ]}
                            url={route('warehouse.get.fields', { module : form.module })}
                            renderer={(data) => {
                                return <>
                                    <td>{data.sub_module}</td>
                                    <td>{data.name}</td>
                                </>
                            }}
                        />
                    </div>
                })
            }
            
            {
                showAddFieldModel &&
                <AddFieldsForm {...modelProps}/>
            }
        </div>
    )
}

const AddFieldsForm = ({title, module, subModules, hideModel}) => {

    const {data, setData, post, processing} = useForm({
        module : module,
        sub_module : subModules[0].value ?? subModules[0] ?? "",
        name : "",
        type : "text",
        is_mandatory : false,
        is_measurable : false,
        measurement_unit : null,
        options : "",
        default_value : "",
        placeholder : "",
        is_export : false,
    })

    const { data : measurements } = useQuery({
        queryKey : ['fetch-measurements'],
        queryFn : () => axios.get(route('warehouse.get.measurements')).then(res => res.data),
        enabled : data.is_measurable || false
    })

    function addCustomField(e){
        e.preventDefault()

        if(processing){
            toast.error("Request in queue")
            return
        }

        post(route('warehouse.fields.store'), {
            onSuccess : () => {
                toast.success("New field added successfully")
                hideModel()
            },
            onError : err => {
                showErrors(err)
            }
        })
    }

    return <>
        <Model title={'Add ' + title + ' field'} modelClassName={'w-180'} hideModel={hideModel}>
            <div className="grid grid-cols-2 gap-x-3 gap-y-5 my-3">
                <Select id={'module'} name={'module'} label={'Select Module'} value={data.module} options={[{id : module, value : module}]} onChange={e => setData("module", e.target.value)}/>
                
                <Select id={'subModule'} name={'subModule'} label={'Select Sub Module'} value={data.sub_module} options={subModules} onChange={e => setData("sub_module", e.target.value)}/>
                
                <Input id={'name'} name={'name'} label={'Field Name'} className={'col-span-2 m-0'} onChange={e => setData("name", e.target.value)}/>

                <Select id={'type'} name={'type'} className={'m-0'} label={'Select Type'} value={data.type} options={['text', 'number', 'date', 'tel', 'url', 'checkbox', 'select', 'textarea', 'file']} onChange={e => setData("type", e.target.value)}/>

                {
                    ['text', 'number', 'date', 'tel', 'url'].includes(data.type) &&
                    <Input id={'placeholder'} name={'placeholder'} label={'Placeholder'} className={'m-0'} onChange={e => setData("placeholder", e.target.value)}/>
                }

                {
                    data.type === "select" &&
                    <Input id={'options'} name={'options'} label={'Options (comma seperated vals)'} className={'m-0'} onChange={e => setData("options", e.target.value)}/>
                }

                {
                    ['select', 'text', 'number'].includes(data.type) &&
                    <Input id={'default_value'} name={'default_value'} label={'Default Value'} className={'m-0'} onChange={e => setData("default_value", e.target.value)}/>
                }

                <div className="flex gap-2 items-center justify-center">
                    <p className='text-xs text-gray-500'>Is Mandatory</p>
                    <Checkbox id='is_mandatory' checked={data.is_mandatory} onChange={val => setData("is_mandatory", val)}/>
                </div>

                <div className="flex gap-2 items-center justify-center">
                    <p className='text-xs text-gray-500'>Is Measurable</p>
                    <Checkbox id='is_measurable' checked={data.is_measurable} onChange={val => setData("is_measurable", val)}/>
                </div>

                {
                    data.is_measurable &&
                    <Select id={'measurement_unit'} name={'measurement_unit'} className={'m-0'} value={data.measurement_unit} label={'Select Measurement Unit'} options={measurements} onChange={e => setData("measurement_unit", e.target.value)}/>
                }
            </div>
            <ModelFooter onCancel={hideModel} confirmChildren={
                <>
                    {
                        processing ? 
                            <div className='flex items-center gap-2'>
                                <LoadingSpinner className={'size-4'}/> <span>Porcessing...</span>
                            </div>
                        : "Confirm"
                    }
                </>
            } onConfirm={addCustomField}/>
        </Model>
    </>
}

export default Main