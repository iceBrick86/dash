import React from 'react'
import { cn } from '../config/utils'

const Card = ({className, children, title}) => {
    return (
        <div className={cn('bg-white rounded-xl border border-gray-300 mb-5', className)}>
            <div className='border-b border-gray-300 px-4 py-3'>
                <p className='text-sm text-gray-700 font-medium'>{title}</p>
            </div>
            <div className='px-4 py-2'>
                {
                    children
                }
            </div>
        </div>
    )
}

export default Card

export const CardTable = ({row = []}) => {
    return <table className='w-full text-sm'>
        <tbody>
            {
                row.map((item, idx) => (
                    <tr key={idx}>
                        <td className='text-gray-500 py-1'>{item[0]}</td>
                        <td className='text-gray-800 py-1 text-right'>{item[1]}</td>
                    </tr>
                ))
            }
        </tbody>
    </table>
}