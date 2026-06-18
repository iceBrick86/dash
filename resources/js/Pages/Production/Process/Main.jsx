import React from 'react'
import { ActionButtons, EditActionButton, PageDescription, PageHeading, PageWraper, ViewActionButton } from '../../../Components/Helper'
import { route } from 'ziggy-js'
import { Table } from '../../../Components/Table'
import { convertToDate } from '../../../config/utils'
import { Link } from '@inertiajs/react'

const Main = () => {
    return (
        <PageWraper>
            <div className='my-5'>
                <PageHeading>Production</PageHeading>
                <PageDescription>Manage all your assigned productions here</PageDescription>
            </div>

            <Table
                name='production-table'
                url={route('production.accepted')}
                columns={[
                    {label : "Lot"},
                    {label : "Order"},
                    {label : "Qty"},
                    {label : "Produced"},
                    {label : "Pending"},
                    {label : "Since"},
                    {label : "Action"},
                ]}
                renderer={row => <>
                    <td>{row.production_name}</td>
                    <td>{row.order?.order_name}</td>
                    <td>{row.qty}</td>
                    <td>{row.qty_produced}</td>
                    <td>{row.qty - row.qty_produced}</td>
                    <td>{convertToDate(row.created_at)}</td>
                    <td>
                        <ActionButtons>
                            <Link href={route('production.view', {productionId : row.id})}>
                                <ViewActionButton />
                            </Link>
                        </ActionButtons>
                    </td>
                </>}
            />
        </PageWraper>
    )
}

export default Main