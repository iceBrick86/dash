import React, { useEffect, useMemo, useState } from 'react'
import { cn } from '../config/utils'
import { ModelFooter } from './Models'
import { Button, LoadingButtonText, Select } from './Form'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft02Icon, ArrowRight02Icon, CircleLock01Icon, Delete01Icon, Edit04Icon, PlusSignIcon, UnavailableIcon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { route } from 'ziggy-js'
import { Link, usePage } from '@inertiajs/react'
// import Select from 'react-select'

export const PageWraper = ({className, children}) => {
    return <div className='col-span-12 flex items-center justify-center'>
        <div className={cn('container', className)}>
            {children}
        </div>
    </div>
}

export const LoadingSpinner = ({className}) => {
    return (
        <div className="flex items-center justify-center">
            <div className={cn('size-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin', className)}></div>
        </div>
    )
}

export const PageHeading = ({className, children}) => {
    return <h5 className={cn('text-xl font-semibold text-gray-800', className)}>{children}</h5>
}

export const PageDescription = ({className, children}) => {
    return <p className={cn("text-xs text-gray-500", className)}>{children}</p>
}

export const AddButton = ({className, children, onClick}) => {
    return <Button onClick={onClick} className={cn('flex gap-2 text-sm items-center px-4', className)}>
        <HugeiconsIcon size={14} icon={PlusSignIcon}/> {children}
    </Button>
}

export const StepForm = ({steps, form = [], onChange = async () => true, processing, modelFooter = false, hideModel = () => {}, submitForm = () => {}}) => {
    const [currentStep, setCurrentStep] = useState(0)
    const maxStep = steps.length

    const cancelForm = () => {
        if(currentStep == 0){
            hideModel()
        }else{
            setCurrentStep(currentStep -1)
        }
    }

    const confirmForm = async (e) => {
        e.preventDefault()

        const changeStep = await onChange(currentStep)

        if(!changeStep){
            return
        }

        if(currentStep <= maxStep - 1){
            if(currentStep === maxStep - 1){
                submitForm()
            }else{
                setCurrentStep(currentStep + 1)
            }
        }
    }

    return <>
        <div className="flex gap-3 items-center justify-center relative overflow-hidden border-b border-gray-200 my-2">
            {
                steps.map((step, idx) => <div key={idx} className={cn(`grow flex items-center justify-center gap-2 rounded-t-xl cursor-pointer`, currentStep == idx && 'bg-green-200/60 text-green-500')} onClick={() => onChange(idx)}>
                    <p className='text-xs text-center py-2 px-3 flex gap-1'>
                        <span className='size-4 bg-white block rounded-full'>{idx+1}</span>
                        {step}</p>
                </div>)
            }
        </div>
        {
            form[currentStep]
        }
        {
            modelFooter &&
            <ModelFooter
                onCancel={cancelForm}
                cancelChildren={
                    currentStep == 0 ?
                        "Cancel"
                    : "Prev"
                }
                onConfirm={confirmForm}
                confirmChildren={
                    currentStep < steps.length - 1 ?
                        "Next"
                    : processing ? <LoadingButtonText>Loading</LoadingButtonText> : "Confirm"
                } />
        }
    </>
}

export const DependentSelectBox = ({module, params, idColumn, valueColumn, name, className, selectComponentClassname, id, value, defaultValue = null , label, enabled = true, onChange = () => {}}) => {


    const {data = [], isLoading} = useQuery({
        queryKey : ['dependent-select', module, params],
        queryFn : () => axios.get(route('lookup.data', { module }), { params }).then(res => res.data),
        enabled : !!module && enabled
    })

    useEffect(() => {
        if(!isLoading && data.length > 0 && !value){
            const initialValue = (defaultValue && defaultValue !== 'Select') 
                ? defaultValue 
                : data[0][idColumn];
                
            onChange({ target: { name, value: initialValue } })
        }
    }, [data, isLoading, value])

    return <div>
        <Select
            name={name}
            className={className}
            id={id}
            label={label}
            value={value}
            onChange={onChange}
            selectComponentClassName={selectComponentClassname}
            options={!isLoading ? data.length > 0 ? data.map(row => {
                return { id : row[idColumn], value : Array.isArray(valueColumn) ? valueColumn.map((item => row[item])).join(' ') : row[valueColumn] }
            }) : ["No data available"] : ["Loading"]}
        />
    </div>
}

export const DependentSelectBoxOld = ({
    module,
    params,
    idColumn,
    valueColumn,
    name,
    className,
    id,
    value,
    defaultValue = null,
    label,
    enabled = true,
    required = false,
    onChange = () => {}
}) => {
    const { data = [], isLoading } = useQuery({
        queryKey: ['dependent-select', module, params],
        queryFn: () => axios.get(route('lookup.data', { module }), { params }).then(res => res.data),
        enabled: !!module && enabled
    });

    const options = useMemo(() => {
        return data.map(row => ({
            value: row[idColumn],
            label: Array.isArray(valueColumn) 
                ? valueColumn.map(item => row[item]).join(' ') 
                : row[valueColumn]
        }));
    }, [idColumn, valueColumn]);

    useEffect(() => {
        if (!isLoading && options.length > 0 && !value) {
            const initialOption = options.find(opt => opt.value === defaultValue) || options[0];
            onChange({ target: { name, value: initialOption.value } });
        }
    }, [options, isLoading, value]);

    const selectedOption = options.find(opt => opt.value === value) || null;

    return (
        <div className={cn('relative m-0', className)}>
            <Select
                id={id}
                instanceId={id}
                name={name}
                options={options}
                value={selectedOption}
                isLoading={isLoading}
                placeholder=""
                onChange={(selected) => {
                    onChange({ target: { name, value: selected ? selected.value : '' } });
                }}
                
                unstyled 
                classNames={{
                    control: ({ isFocused }) => cn(
                        "input peer flex items-center min-h-[40px] appearance-none rounded-l-none", // Matches your select styling
                        isFocused ? "border-primary" : ""
                    ),
                    placeholder: () => "hidden",
                    singleValue: () => "text-black",
                    menu: () => "bg-white border rounded-md mt-1 shadow-lg z-50",
                    option: ({ isFocused, isSelected }) => cn(
                        "px-3 py-2 cursor-pointer capitalize",
                        isFocused ? "bg-gray-100" : "",
                        isSelected ? "bg-blue-50 text-blue-600" : ""
                    ),
                    input: () => "text-black",
                }}
            />
            
            <label 
                htmlFor={id} 
                className={cn(
                    "label pointer-events-none transition-all duration-200",
                    (value || selectedOption) ? "-translate-y-4 scale-75 top-2" : "" 
                )}
            >
                {label}
                {required && <span className='text-red-500 text-xs pl-2'>*</span>}
            </label>
        </div>
    );
}

export const BackButton = ({href, className}) => {
    const { previousUrl  } = usePage().props

    return <Link className={cn(`flex gap-3 items-center text-gray-600 my-3 hover:text-gray-900 hover:gap-4 transition-all duration-200 hover:font-semibold`, className)} href={href || previousUrl}>
        <HugeiconsIcon size={17} icon={ArrowLeft02Icon}/>
        <p>Back</p>
    </Link>
}

export const ActionButtons = ({children}) => {
    return <div className='flex items-center justify-center gap-2'>
        {children}
    </div>
}

export const DeleteActionButton = ({onClick = () => {}, children = <></>, className, title = 'Delete'}) => {
    return <ActionButtonWrapper {...{onClick, title}} className={cn('bg-[#e33829] hover:bg-[#fb402f]', className)}>
        <HugeiconsIcon icon={Delete01Icon} size={15}/>
        {children}
    </ActionButtonWrapper>
}
export const EditActionButton = ({onClick = () => {}, children = <></>, className, title = 'Edit'}) => {
    return <ActionButtonWrapper {...{onClick, title}} className={'bg-primary hover:bg-primary-dark'}>
        <HugeiconsIcon icon={Edit04Icon} size={15}/>
        {children}
    </ActionButtonWrapper>
}

export const ViewActionButton = ({onClick = () => {}, children = <></>, className, title = 'View'}) => {
    return <ActionButtonWrapper {...{onClick, title}} className={'bg-sky-300 hover:bg-sky-400'}>
        <HugeiconsIcon icon={ArrowRight02Icon} size={15}/>
        {children}
    </ActionButtonWrapper>
}

export const LockActionButton = ({onClick = () => {}, children = <></>, className, title = 'View'}) => {
    return <ActionButtonWrapper {...{onClick, title}} className={'bg-amber-300 hover:bg-amber-400'}>
        <HugeiconsIcon icon={CircleLock01Icon} size={15}/>
        {children}
    </ActionButtonWrapper>
}

export const ActionButtonWrapper = ({onClick = () => {}, className, title, children}) => {
    return <button
        title={title}
        onClick={onClick}
        className={cn('text-white py-1.5 rounded-lg px-1.5 cursor-pointer transition-all duration-100', className)}
    >
        {children}
    </button>
}