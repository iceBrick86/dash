import { useForm } from '@inertiajs/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import React from 'react'
import toast from 'react-hot-toast'
import { route } from 'ziggy-js'
import { responseHandler, showErrors } from '../config/utils'

const WarehouseMap = ({warehouseId, materialId}) => {

    const { data } = useQuery({
        queryKey : ['query-warehouse-map', warehouseId],
        queryFn : () => axios.get(route('warehouse.get.warehouse', {warehouseId : warehouseId})).then(res => res.data),
        enabled : !!warehouseId
    })

    const { data : basketList = [] } = useQuery({
        queryKey : ['query-baskets-selected', materialId],
        queryFn : () => axios.get(route('warehouse.material.basket.list', {materialId : materialId})).then(res => res.data),
        enabled : !!materialId
    })

    return (
        <RenderLane map={data?.map} materialId={materialId} basketList={basketList}/>
    )
}

const RenderLane = ({map, materialId, basketList = []}) => {
    return Object.entries(map ?? {}).map(([laneNumber, bays]) => (
        <div key={laneNumber} className='flex col-span-2 justify-start gap-2 items-start'>
            <RenderBay bays={bays} materialId={materialId} basketList={basketList}/>
        </div>
    ))
}

const RenderBay = ({bays, materialId, basketList}) => {

    return Object.entries(bays).map(([bayNumber, levels]) => (
        <div key={bayNumber} className='border border-gray-300 p-2 grid grid-cols-1 gap-3'>
            <RenderLevel levels={levels} materialId={materialId} basketList={basketList}/>
        </div>
    ))
}

const RenderLevel = ({levels, materialId, basketList}) => {

    return Object.entries(levels).map(([levelNumber, baskets]) => (
        <div key={levelNumber} className="h-14 w-16 grid grid-cols-2 border-l-3 pl-1 gap-2" style={{borderColor : baskets[0].level_color}}>
            {
                baskets.map(basket => (
                    <RenderBasket key={basket.id} basket={basket} materialId={materialId} basketList={basketList}/>
                ))
            }
        </div>
    ))
}

const RenderBasket = ({basket, materialId, basketList}) => {

    console.log(basketList);
    

    const queryClient = useQueryClient()

    const {post} = useForm({
        material_id : materialId,
        basket_id : basket.id
    })

    const handleSelect = () => {
        post(route('warehouse.material.basket.toggle'), {
            onSuccess : () => {
                toast.success("Basket toggled")
                queryClient.invalidateQueries({queryKey : ['query-baskets-selected']})
            },
            onError : err => showErrors(err)
        });
    }

    return <div onClick={() => { if (basket.available) handleSelect(); }} className={`group size-6 border border-gray-200 cursor-pointer hover:bg-gray-100 relative ${basketList.includes(basket.id) ? 'bg-green-400' : basket.available || 'bg-gray-100'}`}>
        <div className='absolute group-hover:block hidden bottom-10 w-60'>
            <div  className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-500">Basket {basket.basket}</p>
                    <p className="text-xs text-green-500 px-3 py-0.5 bg-green-100 rounded">Available</p>
                </div>
                <div className="grid grid-cols-5 my-2">
                    <div className="border border-gray-300 h-11 p-2">
                        <div className="size-full" style={{background : basket.level_color}}></div>
                    </div>
                    <div className="border border-gray-300 h-11 p-2 text-center font-semibold text-xl">{basket.lane}</div>
                    <div className="border border-gray-300 h-11 p-2 text-center font-semibold text-xl">{basket.bay}</div>
                    <div className="border border-gray-300 h-11 p-2 text-center font-semibold text-xl">{basket.level}</div>
                    <div className="border border-gray-300 h-11 p-2 text-center font-semibold text-xl">{basket.basket}</div>
                </div>
            </div>
        </div>
    </div>
}

export default WarehouseMap