import React from 'react'
import { ActionButtons, PageDescription, PageHeading, PageWraper, ViewActionButton } from '../../../Components/Helper'
import { Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import { ActiveStatus, SecondaryStatus } from '../../../Components/Status'
import { convertToDate } from '../../../config/utils'
import { Link } from '@inertiajs/react'

const Main = () => {
    return (
        <>
            <PageWraper>
                <PageHeading>Material Release</PageHeading>
                <PageDescription>Manager all requests for raw materials here.</PageDescription>
                <div className='mt-5'>
                    <Table
                        url={route('warehouse.get.material.request')}
                        columns={[
                            {label : "Lot"},
                            {label : "Status"},
                            {label : "Request Date"},
                            {label : "Action"}
                        ]}
                        renderer={(row) => <>
                            <td>{row.get_production.production_name}</td>
                            <td>
                                {
                                    row.get_production.status === 2 ?
                                        <ActiveStatus>Released</ActiveStatus>
                                    : <SecondaryStatus>Reqested</SecondaryStatus>
                                }
                            </td>
                            <td>{convertToDate(row.created_at)}</td>
                            <td>
                                <ActionButtons>
                                    <Link href={route('warehouse.material.request.view', {requestId : row.id})}>
                                        <ViewActionButton />
                                    </Link>
                                </ActionButtons>
                            </td>
                        </>}
                    />
                </div>
            </PageWraper>
        </>
    )
}

export default Main