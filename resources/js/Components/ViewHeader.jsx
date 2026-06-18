import React from 'react'
import { cn } from '../config/utils'

const ViewHeader = ({title = "View Page", className, children}) => {
    return (
        <div className="flex gap-3 my-5">
            <div className="size-15">
                <div className={cn('w-full h-full bg-gray-200 flex items-center justify-center text-3xl font-semibold rounded-2xl', className)}>
                    {title[0]}
                </div>
            </div>
            <div className='flex flex-col items-start justify-center gap-0.5'>
                <h3 className="text-xl font-semibold">{title}</h3>
                <div className={'flex gap-3 items-center'}>
                    {children}
                </div>
            </div>
        </div>
    )
}

export default ViewHeader