import React from 'react'
import { BackButton, PageDescription, PageHeading } from '../../../Components/Helper'
import Card, { CardTable } from '../../../Components/Card'
import { convertToDate } from '../../../config/utils'
import ViewHeader from '../../../Components/ViewHeader'
import { SecondaryTabs } from '../../../Components/Tabs'
import MaterialTests from './MaterialTests'
import MaterialDiscounts from './MaterialDiscounts'
import MaterialCertificates from './MaterialCertificates'

const View = ({material, orderHistory}) => {
    return (
        <div className='col-span-12 flex items-center justify-center'>
            <div className="w-[95%] lg:w-[80%]">
                <BackButton href={'../'}/>
                <ViewHeader title={material.name} className={'bg-amber-400 text-white'}>
                    <PageDescription>{material.group_code} : {new Date(material.created_at).toLocaleDateString("en-in", {
                            day : "2-digit",
                            month : "long",
                            year : "numeric"
                        }).replaceAll("/", "-")}</PageDescription>
                </ViewHeader>
                <div className="grid grid-cols-3 gap-4 py-5">
                    <div className='flex flex-col gap-3'>
                        <Card title={'Matrics'}>
                            <CardTable 
                                row={[
                                    ["Unit Length", [material.unit_length, material.measurement_unit?.value].join(" ")],
                                    ["Unit Width", [material.unit_width, material.measurement_unit?.value].join(" ")],
                                    ["Unit Height", [material.unit_height, material.measurement_unit?.value].join(" ")],
                                    ["Unit Weight", [material.unit_weight, material.weighing_unit?.value].join(" ")],
                                    ["Size", material.size],
                                    ["Color", material.color],
                                    ["Threshold Unit", material.threshold_unit],
                                ]}
                            />
                        </Card>
                        <Card title={'Vender'}>
                            <CardTable 
                                row={[
                                    ["Name", [material.vender?.first_name, material.vender?.last_name].join(" ")],
                                    ["Since", new Date(material.vender?.created_at).toLocaleDateString("en-in", {
                                            day : "2-digit",
                                            month : "long",
                                            year : "numeric"
                                        }).replaceAll("/", "-")
                                    ],
                                ]}
                            />
                        </Card>
                    </div>
                    <div className="col-span-2">
                        <SecondaryTabs tabs={{
                            History : <MaterialHistory orderHistory={orderHistory} />,
                            Tests : <MaterialTests materialId={material.id} tests={[]} editable={!material.locked} />,
                            Discounts : <MaterialDiscounts materialId={material.id} discounts={[]} editable={!material.locked} />,
                            Certificates : <MaterialCertificates materialId={material.id} />,
                            Location : <div />
                        }} />
                    </div>
                </div>
            </div>
        </div>
    )
}

const MaterialHistory = ({orderHistory}) => {
    return <div className='flex flex-col gap-3 py-3'>
        {
            orderHistory.map(order => (
                <div className='w-full bg-white/80 p-3 border-l-3 border-green-300'>
                    <p className='font-semibold text-xs text-gray-700'>{convertToDate(order.created_at)}</p>
                    <p className='text-sm text-gray-500'>{order.units_ordered} units was ordered payment date {convertToDate(order.payment_date)}</p>
                </div>
            ))
        }
    </div>
}

export default View