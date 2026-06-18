import React from 'react'
import { Link, usePage } from '@inertiajs/react'
import { navigationLinks } from '../config/navigation'
import { HugeiconsIcon } from '@hugeicons/react'
import { cn } from '../config/utils'
import DashLogo from '../Components/Logo'
import { useCan } from '../hooks/Permissions'

const Sidebar = () => {

    return (
        <aside className="w-15 bg-[#1a2526] py-2 flex flex-col items-center max-h-screen overflow-hidden overflow-y-scroll overflow-scrollar">
            <div className="my-3">
                <div className="flex items-end gap-1">
                    <DashLogo />
                </div>
            </div>
            <div className="py-6 w-full flex items-center justify-center">
                <Navigations />
            </div>
        </aside>
    )
}

const Navigations = () => {
    const url = usePage().url;
    

    return <nav>
        {
            navigationLinks.filter(link => useCan(link.permission)).map(navLink => {
                const isActive = url.includes(new URL(navLink.href).pathname)

                return <div key={navLink.name} title={navLink.name}>
                    <Link href={navLink.href} className={
                        cn(
                            "flex items-center justify-between py-3 mb-1 px-4 hover:border-green-700 hover:bg-white/10 border-r-3 border-transparent",
                            `${isActive ? 'border-green-700 bg-linear-to-l from-white/20 to-transparent' : ''}`
                        )}
                    >
                        <HugeiconsIcon className="text-3xl text-white/70" icon={navLink.icon} />
                    </Link>
                </div>
            })
        }
    </nav>
}

export default Sidebar