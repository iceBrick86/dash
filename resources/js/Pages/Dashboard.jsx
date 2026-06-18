import React, { useEffect } from 'react'
import { PageDescription, PageHeading } from '../Components/Helper'
import { HugeiconsIcon } from '@hugeicons/react'
import { LeftToRightListNumberIcon } from '@hugeicons/core-free-icons'
import { cn } from '../config/utils'
import { router } from '@inertiajs/react'

const Dashboard = ({warehouse}) => {

    useEffect(() => {
        router.reload({ 
            only: ['warehouse'],
            preserveState: true,
            preserveScroll: true 
        });
    }, []);

    return (
        <div className="col-span-12 p-2">
            <div className="p-4">

                <div className="w-full flex justify-center">
                    <div className="container grid grid-cols-5 gap-3">
                        <div className="col-span-full mb-5">
                            <PageHeading>Dashboard</PageHeading>
                            <PageDescription>Quick view here</PageDescription>
                        </div>

                        {
                            !warehouse ?
                                <>
                                    <QuickViewSkeleton />
                                    <QuickViewSkeleton />
                                    <QuickViewSkeleton />
                                    <QuickViewSkeleton />
                                    <QuickViewSkeleton />
                                </>
                            : <>
                                <QuickViewCard title={'Warehouses'} number={warehouse?.count} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Baskets'} number={warehouse?.basket?.count} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Baskets Assigned'} number={warehouse?.basket?.assigned} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Max Levels'} number={warehouse?.levels} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Baskets Available'} number={(warehouse?.basket?.count ?? 0) - ((warehouse?.basket?.assigned) ?? 0)} icon={LeftToRightListNumberIcon}/>

                                <QuickViewCard title={'Venders'} number={warehouse?.venders?.count} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Test Venders'} number={warehouse?.venders?.test?.count} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Active Test Venders'} number={warehouse?.venders?.test?.active} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Supplier Venders'} number={warehouse?.venders?.supplier?.count} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Active Supplier Venders'} number={warehouse?.venders?.supplier?.active} icon={LeftToRightListNumberIcon}/>

                                <QuickViewCard title={'Materials'} number={warehouse?.materials?.count} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Locked Materials'} number={warehouse?.materials?.locked} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Active Materials'} number={warehouse?.materials?.active} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Material Groups'} number={warehouse?.materials?.groups} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Below Threshold'} number={warehouse?.materials?.below_threshold} icon={LeftToRightListNumberIcon}/>

                                <QuickViewCard title={'New Orders'} number={warehouse?.orders?.new} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Total Orders'} number={warehouse?.orders?.count} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Completed Orders'} number={warehouse?.orders?.completed} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Partial Completed Orders'} number={warehouse?.orders?.partial_completed} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Cancelled Orders'} number={warehouse?.orders?.cancelled} icon={LeftToRightListNumberIcon}/>

                                <QuickViewCard title={'Stock Units'} number={warehouse?.stock?.count} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Expiry Approaching'} number={warehouse?.stock?.expiry_approaching} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Quarantained Units'} number={warehouse?.stock?.quarantine} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Units Expired'} number={warehouse?.stock?.expired} icon={LeftToRightListNumberIcon}/>
                                <QuickViewCard title={'Stored'} number={warehouse?.stock?.moved} icon={LeftToRightListNumberIcon}/>
                            </>
                        }


                    </div>
                </div>
            </div>
        </div>
    )
}

const QuickViewSkeleton = () => {
    return (
        <div className='bg-white rounded-lg p-5'>
            <div className="flex justify-between">
                <div className="pb-5">
                    <div className='h-6 w-10 bg-gray-300 animate-pulse'></div>
                </div>
                <div className="size-5 bg-gray-300 animate-pulse"></div>
            </div>
            <div className="flex gap-3 items-center">
                <div className='h-3 w-20 bg-gray-200 animate-pulse'></div>
            </div>
        </div>
    )
}

const QuickViewCard = ({title, number, icon, className}) => {

    

    return (
        <div className={cn('bg-white rounded-lg p-5', className)}>
            <div className="flex justify-between">
                <div className='pb-3'>
                    <p className="text-2xl font-bold">{number || 0}</p>
                </div>
                <HugeiconsIcon size={14} icon={icon || LeftToRightListNumberIcon} />
            </div>
            <div className="flex gap-3 items-center">
                <h4 className='text-xs text-gray-500'>{title || "Quick Card"}</h4>
            </div>
        </div>
    )
}

export default Dashboard