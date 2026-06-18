import React, { Activity, useEffect, useState } from 'react'
import { Button, FormBuilder, Input, SecondaryButton } from '../../../Components/Form'
import { HugeiconsIcon } from '@hugeicons/react'
import { Delete01Icon, Edit04Icon, PlusSignIcon } from '@hugeicons/core-free-icons'
import Model from '../../../Components/Models'
import { useForm } from '@inertiajs/react'
import { route } from 'ziggy-js'
import { LoadingSpinner } from '../../../Components/Helper'
import toast from 'react-hot-toast'

const Main = ({measurement, level, label}) => {

    const measurementForm = [
        {
            tag : "input",
            label  : "Measurement",
            name : "name",
            id : "measurementName",
            className : "mb-3"
        },
        {
            tag : "input",
            label  : "Symbol",
            name : "value",
            id : "measurementSymbol",
            className : "mb-3"
        },
    ]

    const levelForm = [
        {
            tag : "input",
            label  : "Level name",
            name : "name",
            id : "levelName",
            className : "mb-3"
        },
        {
            tag : "input",
            type : "color",
            label  : "Color",
            name : "value",
            id : "levelColor",
            className : "mb-3"
        },
    ]

    const labelForm = [
        {
            tag : "input",
            label  : "Label status",
            name : "name",
            id : "levelName",
            className : "mb-3"
        },
        {
            tag : "input",
            label  : "status",
            name : "value",
            id : "labelStatus",
            className : "mb-3"
        },
    ]
    

    return (
        <div className='grid grid-cols-4 gap-3 col-span-12'>
            <DepedencyCard cardName={'Measurement'} type={'measurement'} depenencyData={measurement} form={measurementForm}/>
            <DepedencyCard cardName={'Level (color)'} type={'level'} depenencyData={level} form={levelForm} formatValue={'color'}/>
            <DepedencyCard cardName={'Label'} type={'label'} depenencyData={label} form={labelForm}/>
        </div>
    )
}

export default Main

const DepedencyCard = ({cardName, type, depenencyData, form, formatValue = 'text'}) => {
    const [showModel, setShowModel] = useState(false)

    const {data, setData, post, processing} = useForm({
        type : type,
        name : "",
        value : ""
    })

    const formFields = form.map(f => {
        return {
            ...f,
            value : data[f.name] || "",
            onChange : (e) => setData(f.name, e.target.value)
        }
    })

    function storeData(e){
        e.preventDefault()
        if(processing)
            return

        post(route('warehouse.dependencies.store'), {
            onSuccess : () => {
                setShowModel(false)
                toast.success(`New ${type} added successully.`)
            },
            onError : (err) => {
                console.log(err);
                toast.error("Somthing went wrong")
            }
        })
    }

    return <div>
        <div className='bg-white rounded-lg border border-gray-300'>
            <div className="py-2 px-3 flex items-center justify-between rounded-t-lg">
                <p className='text-sm pl-2 border-l-4 border-green-400'>{cardName}</p>
                <SecondaryButton onClick={() => setShowModel(true)} className={'text-xs flex items-center gap-1'}>
                    <HugeiconsIcon size={12} icon={PlusSignIcon}/> Add
                </SecondaryButton>
            </div>
            <DisplayDepedencies depedenciesArray={depenencyData} formatValue={formatValue}/>
        </div>
        
        {
            showModel &&
            <FormModel form={formFields} title={'Add ' + cardName} processing={processing} submit={storeData} hideModel={() => setShowModel(false)}/>
        }
    </div>
}


const FormModel = ({form, processing, title, submit = () => {}, hideModel = () => {}}) => {
    return <Model title={title} hideModel={hideModel}>
        <div className='py-3'>
            <FormBuilder builder={form}/>
            <div className="flex justify-between items-center pt-3">
                <SecondaryButton className={'text-sm'} onClick={hideModel}>Close</SecondaryButton>
                <Button className={'text-sm px-3 flex items-center gap-2'} onClick={submit}>{
                    processing ?
                        <> <LoadingSpinner className={'size-6 border-white border-t-white/20'} /> Processing... </>
                    : 'Confirm'
                }
                </Button>
            </div>
        </div>
    </Model>
}

const DisplayDepedencies = ({depedenciesArray, formatValue}) => {
    return <div className='my-2'>
        <Activity mode={depedenciesArray ? "visible" : 'hidden'}>
            {
                depedenciesArray.map((dependency) => {
                    return <div className='flex justify-between px-3 py-1 border-t-2 border-gray-100 hover:bg-gray-50 text-sm' key={dependency.id}>
                        <p>{dependency.name}</p>
                        {
                            formatValue === "color" ? 
                            <div className='size-5' style={{backgroundColor : dependency.value}}>

                            </div>
                            :
                            <p className='text-gray-500'>{dependency.value}</p>
                        }
                        <div className='flex gap-1'>
                            <HugeiconsIcon className='size-6 p-1 rounded bg-green-500 text-white cursor-pointer' icon={Edit04Icon}/>
                            <HugeiconsIcon className='size-6 p-1 rounded bg-red-500 text-white cursor-pointer' icon={Delete01Icon}/>
                        </div>
                    </div>
                })
            }
        </Activity>
    </div>
}