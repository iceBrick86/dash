import React from 'react'
import { ActionButtons, PageDescription, PageHeading, PageWraper, ViewActionButton } from '../../../Components/Helper'
import { Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import { convertToDate } from '../../../config/utils'
import { ActiveStatus, DeletedStatus, SecondaryStatus } from '../../../Components/Status'
import { Link } from '@inertiajs/react'

const Main = () => {
    return (
        <PageWraper>
            <PageHeading>Production Testing</PageHeading>
            <PageDescription>Manage all production tests from here and submit results.</PageDescription>

            <div className='my-5'>
                <Table
                    url={route('production.test.table')}
                    columns={[
                        {label : "Production"},
                        {label : "Started At"},
                        {label : "Status"},
                        {label : "Action"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.production.production_name}</td>
                        <td>{convertToDate(row.created_at)}</td>
                        <td>
                            {
                                row.status == 1 ?
                                    <SecondaryStatus>Pending</SecondaryStatus>
                                : row.status == 2 ?
                                    <ActiveStatus>Passed</ActiveStatus>
                                : <DeletedStatus>Failed</DeletedStatus>
                            }
                        </td>
                        <td>
                            <ActionButtons>
                                <Link href={route('production.test.view', {jobId : row.id})}>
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