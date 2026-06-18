import React, { useState } from 'react'
import { cn } from '../config/utils'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Tick01Icon, Tick02Icon, ViewIcon } from '@hugeicons/core-free-icons'
import { DependentSelectBox, LoadingSpinner } from './Helper'


export const FormBuilder = ({builder = []}) => {
    return builder.map((formElm, idx) => {
        if(formElm.tag === "input"){
            return <Input key={idx} {...formElm} />
        }
        if(formElm.tag === "textarea"){
            return <Textarea key={idx} {...formElm} />
        }
        if(formElm.tag === "select"){
            return <Select key={idx} {...formElm} />
        }
    })
}

export const Input = ({id, label, type = "text", placeholder = "", value, className, inputComponentClassName, name, onChange = () => {}, required = false, min, max}) => {
    const [inputType, setInput] = useState(type)



    return <div className={cn('relative m-0', className)}>
        <input
            id={id}
            name={name}
            type={inputType}
            className={cn(`input peer`, type === "color" && 'h-9', inputComponentClassName)}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            required={required}
            min={min}
            max={max}
        />
        <label htmlFor={id} className="label">
            {label}
            {required &&
            <span className='text-red-500 text-xs pl-2'>*</span>}
        </label>
        {
            type === "password" &&
            <div className='absolute right-2 top-2' onClick={ _ => setInput(prev => prev === "text" ? "password" : "text")}>
                <HugeiconsIcon icon={ViewIcon} className={`cursor-pointer text-gray-600 `} />
                {
                    inputType === "text" &&
                    <div className='pointer-events-none h-5 w-1.5 flex items-center justify-center bg-white top-0.5 right-2.5 rotate-45 absolute'>
                        <div className='h-5 w-0.5 bg-gray-700'></div>
                    </div>
                }
            </div>
        }
    </div>
}

export const Select = ({className, selectComponentClassName, name, id, options = [], value, label, onChange = () => {}, required=false}) => {
    return <div className={cn('relative m-0', className)} >
        <select name={name} id={id} className={cn(`input peer`, selectComponentClassName)} value={value} onChange={onChange} required={required}>
            {
                options.map((opt, idx) => {
                    return <option key={opt.id || idx} value={opt.id ?? opt} className='capitalize'>{opt.value || opt}</option>
                })
            }
        </select>
        <label htmlFor={id} className="label">{label}
            {required &&
            <span className='text-red-500 text-xs pl-2'>*</span>}
        </label>
    </div>
}

export const Checkbox = ({size = 'size-5', id='checkbox', checked, onChange = () => {}}) => {
    return <div className={cn('relative', size)}>
        <input checked={checked} onChange={e => onChange(e.target.checked)} id={id} type="checkbox" className='peer appearance-none cursor-pointer h-full w-full border border-gray-400 rounded checked:bg-green-200 checked:border-green-500' />
        <label htmlFor={id} className='absolute top-0.5 left-0 hidden peer-checked:block pointer-events-none'>
            <HugeiconsIcon size={18} icon={Tick02Icon} className='text-white'/>
        </label>
    </div>
}

export const MeasuredInput = ({id, label, placeholder, value, unitValue, className, name, onChange = () => {}, onUnitChange = () => {}, required=false}) => {
    return <div className={cn('grid grid-cols-3', className)}>
        <Input
            id={id}
            name={name}
            label={label}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            className={'col-span-2'}
            inputComponentClassName={'rounded-r-none'}
        />
        <DependentSelectBox 
            module={'dependency'}
            params={{folder : "Warehouse", type : "measurement"}}
            id={'unit_' + id}
            name={'unit_' + name}
            label={'Unit'}
            idColumn={'id'}
            valueColumn={'value'}
            onChange={onUnitChange}
            value={unitValue}
            selectComponentClassname={'rounded-l-none'}
        />
    </div>
}


export const Textarea = ({id, label, placeholder, value, className, name, onChange = () => {}, required=false}) => {
    return <div className={cn('relative my-3', className)}>
        <textarea id={id} name={name} className={`input peer`} placeholder={placeholder} value={value} onChange={onChange} />
        <label htmlFor={id} className="label">
            {required ?
                <span className='text-red-500 text-xs pl-2'>*</span> : ""}
            {label}
        </label>
    </div>
}

export const Button = ({children, className, title, onClick = () => {}}) => {
    return <button
        onClick={onClick}
        title={title}
        className={cn('bg-[#55b832] text-white hover:bg-[#46b04a] py-1.5 rounded-lg px-2 cursor-pointer', className)}>
        {children}
    </button>
}

export const SecondaryButton = ({children, className, title, onClick = () => {}}) => {
    return <button
        onClick={onClick}
        title={title}
        className={cn('border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-200 py-1.5 rounded-lg px-4 cursor-pointer text-sm', className)}>
        {children}
    </button>
}

export const LoadingButtonText = ({children}) => {
    return <div className='flex gap-2'>
        <LoadingSpinner className={'size-5 border-white border-t-white/20'}/>
        {children}
    </div>
}

export const ConfirmButton = ({children, className, title, onClick = () => {}}) => {
    return <Button onClick={onClick} title={title} className={cn('py-1 px-1.5 flex items-center justify-center', className)} >
        <HugeiconsIcon icon={Tick01Icon} size={18}/>
        {children}
    </Button>
}

export const RejectButton = ({children, className, title, onClick = () => {}}) => {
    return <Button onClick={onClick} title={title} className={cn(className, 'bg-[#e33829] hover:bg-[#fb402f] py-1 px-1.5')} >
        <HugeiconsIcon icon={Cancel01Icon} size={18}/>
        {children}
    </Button>
}