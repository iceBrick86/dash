import React from 'react'
import { cn } from '../config/utils'
import { HugeiconsIcon } from '@hugeicons/react'
import { Progress04Icon, Tick01Icon } from '@hugeicons/core-free-icons'

export const ActiveStatus = ({className, children}) => {
    return <Wraper>
        <p className={cn('px-2 py-0.1 text-xs border border-green-500 bg-green-100 text-green-500 rounded-full flex items-center gap-1', className)}> <span className='size-1 rounded-full bg-green-500 block'></span> {children ?? "Active"}</p>
    </Wraper>
}

export const ProgressStatus = ({className, children}) => {
    return <Wraper>
        <p className={cn('px-2 py-0.1 text-xs border border-sky-500 bg-sky-100 text-sky-500 rounded-full flex items-center gap-1', className)}> <HugeiconsIcon icon={Progress04Icon} size={12}/> {children ?? "Progress"}</p>
    </Wraper>
}

export const CompletedStatus = ({className, children}) => {
    return <Wraper>
        <p className={cn('px-2 py-0.1 text-xs border border-teal-500 bg-teal-100 text-teal-500 rounded-full flex items-center gap-1', className)}> <HugeiconsIcon icon={Tick01Icon} size={12}/> {children ?? "Completed"}</p>
    </Wraper>
}

export const DisabledStatus = ({className, children}) => {
    return <Wraper>
        <p className={cn('px-2 py-0.1 text-xs border border-amber-500 bg-amber-100 text-amber-500 rounded-full flex items-center gap-1', className)}> <span className='size-1 rounded-full bg-amber-500 block'></span> {children ?? "Disabled"}</p>
    </Wraper>
}

export const SecondaryStatus = ({className, children}) => {
    return <Wraper>
        <p className={cn('px-2 py-0.1 text-xs border border-gray-500 bg-gray-100 text-gray-500 rounded-full flex items-center gap-1', className)}> <span className='size-1 rounded-full bg-gray-500 block'></span> {children ?? "Hidden"}</p>
    </Wraper>
}

export const DeletedStatus = ({className, children}) => {
    return <Wraper>
        <p className={cn('px-2 py-0.1 text-xs border border-red-500 bg-red-100 text-red-500 rounded-full flex items-center gap-1', className)}> <span className='size-1 rounded-full bg-red-500 block'></span> {children ?? "Deleted"}</p>
    </Wraper>
}

const Wraper = ({children}) => {
    return <div className="flex justify-center">
        {children}
    </div>
}