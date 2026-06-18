import React from 'react'
import { PageDescription, PageHeading, PageWraper } from '../../../Components/Helper'
import { Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import { convertToDate } from '../../../config/utils'

const Main = () => {
    return (
        <PageWraper>
            <PageHeading>Storage Area</PageHeading>
            <PageDescription>All batches passed production will be displayed here.</PageDescription>

            <div className='py-3'>
                <Table
                    name='storage-table'
                    url={route('production.storage.table')}
                    columns={[
                        {label : "batch"},
                        {label : "qty"},
                        {label : "recipe"},
                        {label : "produced at"},
                        {label : "expiry"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.batch_name}</td>
                        <td>{row.qty}</td>
                        <td>{row.production.order.ordered_product.recipe_name}</td>
                        <td>{convertToDate(row.ended_at)}</td>
                        <td>{convertToDate(new Date(row.ended_at).setMonth(new Date(row.ended_at).getMonth() + row.production.order.ordered_product.lifespan))}</td>
                    </>}
                />
            </div>
        </PageWraper>
    )
}

export default Main