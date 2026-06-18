import React from 'react'
import { ActionButtons, PageDescription, PageHeading, PageWraper, ViewActionButton } from '../../../Components/Helper'
import { Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import { Link } from '@inertiajs/react'

const Main = () => {
    return (
        <PageWraper>
            <PageHeading>Package Allocations</PageHeading>
            <PageDescription>Allocate packages to ordered items here manage the allocations.</PageDescription>

            <div className='py-3'>
                <Table
                    url={route('packaging.allocation.table')}
                    columns={[
                        {label : "order"},
                        {label : "product"},
                        {label : "units"},
                        {label : "size"},
                        {label : "available units"},
                        {label : "action"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.order.order_name}</td>
                        <td>{row.recipe.recipe_name}</td>
                        <td>{row.units}</td>
                        <td>{row.unit_size} {row.measurement.value}</td>
                        <td>{row.available_units}</td>
                        <td>
                            <ActionButtons>
                                <Link href={route('packaging.allocation.item.view', {shipmentItemId : row.id})}>
                                    <ViewActionButton />
                                </Link>
                            </ActionButtons>
                        </td>
                    </>}
                />
            </div>
        </PageWraper>
    )
}

export default Main