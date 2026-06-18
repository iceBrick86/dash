import React from 'react'
import { ActionButtons, AddButton, DeleteActionButton, PageDescription, PageWraper } from '../../../Components/Helper'
import ViewHeader from '../../../Components/ViewHeader'
import { Input, LoadingButtonText } from '../../../Components/Form'
import { useForm } from '@inertiajs/react'
import { route } from 'ziggy-js'
import { convertToDate, responseHandler } from '../../../config/utils'
import { useQueryClient } from '@tanstack/react-query'
import { Table } from '../../../Components/Table'

const View = ({item}) => {
    return (
        <PageWraper>
            <ViewHeader title={item.order.order_name}>
                <PageDescription>{item.recipe.recipe_name} | {item.unit_size} {item.measurement.value} | {item.units} unit(s)</PageDescription>
            </ViewHeader>
            <div className="py-3">
                <AddBatchForm itemId={item.id}/>
                <Table
                    name='allocated-packages-table'
                    url={route('packaging.allocation.allocated.table', {shipmentItemId : item.id})}
                    columns={[
                        {label : "package"},
                        {label : "units"},
                        {label : "expiry"},
                        {label : "action"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.package.package_name}</td>
                        <td>{row.units}</td>
                        <td>{convertToDate(row.package.expiry)}</td>
                        <td>
                            <ActionButtons>
                                <DeleteActionButton />
                            </ActionButtons>
                        </td>
                    </>}
                />
            </div>

        </PageWraper>
    )
}

const AddBatchForm = ({itemId}) => {
    const { post, data, setData, processing, reset } = useForm({
        item_id : itemId,
        package_id : "",
        units : "",
    })
    const queryClient = useQueryClient()

    const addPackage = () => {
        post(route('packaging.allocation.allocate'), responseHandler(reset, ['allocated-packages-table'], queryClient))
    }

    return <div className='py-3'>
        <div className="grid grid-cols-5 gap-3">
            <Input label={'Package'} value={data.package_id} onChange={e => setData("package_id", e.target.value)} className={'col-span-2 mb-0'}/>
            <Input label={'Units'} value={data.units} onChange={e => setData("units", e.target.value)} className={'col-span-2 mb-0'}/>
            <div className="flex items-center justify-end">
                <AddButton onClick={addPackage}>{processing ? <LoadingButtonText>Processing...</LoadingButtonText> : "Add Batch"}</AddButton>
            </div>
        </div>
    </div>
}

export default View