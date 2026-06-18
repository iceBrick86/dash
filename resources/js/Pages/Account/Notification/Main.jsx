import React, { useState } from 'react'
import { AddButton, BackButton, LoadingSpinner, PageDescription, PageHeading, PageWraper } from '../../../Components/Helper'
import Card from '../../../Components/Card'
import { Button, Checkbox, Input, LoadingButtonText, Select } from '../../../Components/Form'
import { convertToDate, responseHandler } from '../../../config/utils'
import Model, { ModelFooter } from '../../../Components/Models'
import { useForm, usePage } from '@inertiajs/react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { route } from 'ziggy-js'
import axios from 'axios'
import { HugeiconsIcon } from '@hugeicons/react'
import { InformationCircleIcon, Message01Icon } from '@hugeicons/core-free-icons'

const Main = () => {

    const [addRoom, setAddRoom] = useState(false)
    const [viewRoom, setViewRoom] = useState(null)

    const {data : notifications = [], isFetching} = useQuery({
        queryKey : ['notifiaction-center'],
        queryFn : () => axios.get(route('notifications.get')).then(res => res.data.data)
    })

    return (
        <PageWraper className={'lg:w-full flex items-center justify-center'}>
            <div className="container">
                <div>
                    <PageHeading>Notification Center</PageHeading>
                    <PageDescription>Manage all your notifications and tasks here.</PageDescription>
                </div>
                <div className="grid grid-cols-3 gap-3 py-5">
                    <div className="col-span-full mb-3 flex">
                        <Select options={["New", "Read", "All"]} label={"Select Type"} selectComponentClassName={'bg-white'}/>
                    </div>
                    <div className="col-span-full">
                        {
                            isFetching ? 
                                <p>Loading data...</p>
                            :
                            notifications.length > 0 ?
                                notifications.map(notification => (
                                    <Notification payload={notification}/>
                                ))
                            :   <div className="bg-white p-2 border border-gray-300 flex items-center gap-2">
                                <HugeiconsIcon icon={InformationCircleIcon}/> <p className='text-gray-500'>No new notifications found</p>
                            </div>

                        }
                    </div>
                    {/* <div className="col-span-1">
                        <Card title={<span className='font-semibold'>Conversation Rooms</span>}>
                            {
                                viewRoom ?
                                    <Room room={viewRoom} back={() => setViewRoom(null)}/>
                                :
                                <>
                                    <div className='flex items-center justify-end'>
                                        <AddButton onClick={() => setAddRoom(true)}>Add Room</AddButton>
                                    </div>
                                    <AvailableRooms setSelectedRoom={(room) => setViewRoom(room)}/>
                                </>
                            }
                        </Card>
                    </div> */}
                </div>
            </div>
            {/* {
                addRoom &&
                <AddRoomModel hideModel={() => setAddRoom(false)}/>
            } */}
        </PageWraper>
    )
}

const AddRoomModel = ({hideModel = () => {}}) => {

    const {post, data, setData, processing} = useForm({
        title : ""
    })
    const queryClient = useQueryClient()

    const createRoom = () => {
        post(route('notification.room.add'), responseHandler(hideModel, ['notifications-rooms'], queryClient))
    }

    return <Model hideModel={hideModel} title='Add Conversation Room'>
            <div className="my-3">
                <Input label={'Title'} name={'title'} value={data.title} onChange={e => setData("title", e.target.value)}/>
            </div>
        <ModelFooter
            confirmChildren={processing ? <LoadingButtonText>Creating...</LoadingButtonText> : "Add Room"}
            onCancel={hideModel}
            onConfirm={createRoom}
        />
    </Model>
}

const AvailableRooms = ({setSelectedRoom = () => {}}) => {
    const { data = [] } = useQuery({
        queryKey : ['notifications-rooms'],
        queryFn : () => axios.get(route('notification.get.rooms')).then(res => res.data).catch(e => console.log(e))
    })

    return <div className='my-3'>
        {
            data.map(room => <div key={room.id} className='border-b border-gray-200 py-px cursor-pointer' onClick={() => setSelectedRoom(room)}>
                <div className='border border-transparent hover:border-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 py-2 px-4 flex items-center justify-between'>
                    <h5 className="font-medium text-xs">{room.title}</h5>
                    <div className='size-5 bg-white rounded-full text-green-500 flex items-center justify-center'>
                        <span className='text-xs font-semibold'>2</span>
                    </div>
                </div>
            </div>)
        }
    </div>
}

const Room = ({back = () => {}, room}) => {

    const {data : messages = []} = useQuery({
        queryKey : ['room-conversations'],
        queryFn : () => axios.get(route('notification.get.conversations', {id : room.id})).then(res => res.data)
    })

    const {post, data, setData, processing, reset} = useForm({
        roomId : room.id,
        message : ""
    })
    const queryClient = useQueryClient() 
    const page = usePage()

    const sendNewMessage = () => {
        post(route('notification.message.send'), responseHandler(reset, ['room-conversations'], queryClient))
    }

    return <div>
        <div onClick={back} className='my-3'><BackButton /></div>
        <div>
            <h6 className='text-xs font-medium'>{room.title}</h6>
            <div className="my-2 flex w-full">
                <Input className={'grow'} inputComponentClassName={'rounded-r-none'} label={'Message'} value={data.message} onChange={e => setData("message", e.target.value)}/>
                <Button className={'px-5 rounded-l-none'} onClick={sendNewMessage}><HugeiconsIcon size={15} icon={Message01Icon}/></Button>
            </div>
            <div className='my-2 relative overflow-hidden'>
                <div className={`absolute ${processing ? 'top-2' : '-top-10'} flex items-center justify-center`}>
                    <div className="bg-gray-500 rounded-full py-1 px-3 text-xs flex items-center gap-3"><LoadingSpinner className={'size-5 border-white border-t-transparent'}/> Loading...</div>
                </div>
                {
                    messages.map(msg => <div key={msg.id} className={`flex items-center ${page.props.auth?.user?.id === msg.sender_id ? 'justify-end' : 'justify-start'}`}>
                        <div className='text-right'>
                            <div className='rounded-lg text-sm border border-gray-100 px-4 py-2 bg-gray-100'>{msg.message}</div>
                            <p className='text-xs text-gray-500'>{convertToDate(msg.created_at)}</p>
                        </div>
                    </div>)
                }
            </div>
        </div>
    </div>
}

const Notification = ({payload}) => {

    return <div className='my-1 bg-white flex gap-2 px-3 py-3 shadow'>
        <div className="w-6">
            <Checkbox />
        </div>
        <div className='grow'>
            <div className="flex justify-between items-center">
                <p className='text-sm font-semibold'>{payload.title}</p>
                <p className='text-xs text-gray-400'>{convertToDate(new Date(payload.created_at))}</p>
            </div>
            <p className='text-sm text-gray-500'>{payload.message}</p>
        </div>
    </div>
}

const Message = ({notification}) => {
    return <div>

    </div>
}

export default Main