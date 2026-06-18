import React, { useState } from 'react'
import { cn } from '../config/utils'

const Tabs = ({tabs}) => {
    const tabKeys = Object.keys(tabs) || []
    const [activeTab, setActiveTab] = useState(tabKeys[0])

    return (
        <>
            <div className='flex items-center justify-center gap-3 my-5'>
                {
                    tabKeys.map((tab, idx) => (
                        <button key={idx}
                            onClick={() => setActiveTab(tab)}
                            className={cn(
                                'text-sm py-1.5 px-5 rounded-full border-2 border-gray-800 capitalize',
                                activeTab === tab ? 'bg-gray-800 text-white' : 'hover:bg-gray-300 cursor-pointer transition-all duration-150'
                            )}>{tab}</button>
                    ))
                }
            </div>
            {
                tabs[activeTab]
            }
        </>
    )
}

export default Tabs


export const SecondaryTabs = ({tabs}) => {
    const tabKeys = Object.keys(tabs) || []
    const [activeTab, setActiveTab] = useState(tabKeys[0])

    return (
        <>
            <div className="flex gap-2 border-b border-gray-300">
                {
                    tabKeys.map((tab, idx) => (
                        <button
                            key={idx}
                            onClick={() => setActiveTab(tab)}
                            className={cn(
                                'text-gray-600 text-sm cursor-pointer py-2 px-3 border-b-2 bg-gray-100 rounded-t-lg',
                                activeTab === tab ? 'border-amber-400 text-amber-500' : 'border-transparent hover:border-amber-400 transition-all duration-150'
                            )}>
                            {tab}
                        </button>
                    ))
                }
            </div>
            <div className='flex flex-col gap-3 py-3'>
            {
                tabs[activeTab]
            }
            </div>
        </>
    )
}