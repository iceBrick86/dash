import React from 'react'
import { Search01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'

const Toppane = () => {
    return (
        <div className="w-full border-b-2 border-gray-100 text-white py-3 bg-white">
            <div className="flex justify-between items-center px-5">
                <div className="flex gap-2 items-center">
                    <div className="size-10 bg-gray-300 rounded-full">

                    </div>
                    <div>
                        <h5 className="font-semibold text-[#1e1e1e]">Roshan Singh</h5>
                        <p className="text-xs text-gray-500">Operational Admin</p>
                    </div>
                </div>
                <div className="w-90 focus-within:border-black/80 flex items-center border-2 py-2 px-3 rounded-xl border-gray-200 bg-white">
                    <HugeiconsIcon className="text-3xl text-black/80" icon={Search01Icon} />
                    <input type="text" className="focus:outline-0 grow pl-2 placeholder:text-[#5e5e5e] text-black text-xs" placeholder="What are you looking for" />
                </div>
            </div>
        </div>
    )
}

export default Toppane