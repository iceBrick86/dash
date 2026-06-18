import React from 'react'
import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { SecondaryButton, Button, LoadingButtonText } from './Form'
import { cn } from '../config/utils'
import { createPortal } from 'react-dom'

const Model = ({children, title = "dash", hideModel = () => {}, modelClassName}) => {
    const ModelContent = (
        <div className="fixed top-0 left-15 h-screen w-full bg-indigo-950/30 flex items-center justify-center">
            <div className={cn('animate-slide-down bg-white rounded-2xl min-w-100 overflow-hidden', modelClassName)}>
                <div className='max-h-[70vh] overflow-hidden overflow-y-scroll px-8 py-5 overflow-scrollar'>
                    <div className="flex items-center justify-between">
                        <p className="font-medium">{title}</p>
                        <div onClick={hideModel}>
                            <HugeiconsIcon size={18} className="cursor-pointer text-gray-500 hover:text-gray-700" icon={Cancel01Icon} />
                        </div>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    )

    return createPortal(ModelContent, document.body)
}

export default Model

export const ModelFooter = ({cancelChildren = "Cancel", confirmChildren = "Confirm", onCancel = () => {}, onConfirm = () => {}, showCancelButton = true, showConfirmButton = true}) => {
    return <div className="flex justify-between items-center pt-3">
        {
            showCancelButton &&
            <SecondaryButton className={'text-sm'} onClick={onCancel}>{cancelChildren}</SecondaryButton>
        }
        {
            showConfirmButton &&
            <Button className={'text-sm px-3 flex items-center gap-2 capitalize'} onClick={onConfirm}>{confirmChildren}</Button>
        }
    </div>
} 

export const ConfirmationModel = ({hideModel = () => {}, message = "You want to delete this item", onConfirm = () => {}, processing = false, confirmText = "Confirm"}) => {
    return <Model title='Question ?' hideModel={hideModel} modelClassName={'w-100'}>
        <div className='my-5'>
            <p className='text-xl text-center my-3'>Are you sure?</p>
            <p className='text-sm text-gray-500 text-center'>{message}</p>
        </div>
        <ModelFooter
            confirmChildren={
                processing ? <LoadingButtonText>Processing</LoadingButtonText> : confirmText
            }
            onCancel={hideModel}
            onConfirm={onConfirm}
        />
    </Model>
}

export const DeleteConfirmationModel = ({hideModel = () => {}, message = "You want to delete this item", onConfirm = () => {}, processing = false}) => {
    return <Model title='Question ?' hideModel={hideModel} modelClassName={'w-100'}>
        <div className='my-5'>
            <p className='text-xl text-center my-3'>Are you sure?</p>
            <p className='text-sm text-gray-500 text-center'>{message}</p>
        </div>
        <ModelFooter
            confirmChildren={
                processing ? <LoadingButtonText>Processing</LoadingButtonText> : "Delete"
            }
            onCancel={hideModel}
            onConfirm={onConfirm}
        />
    </Model>
}