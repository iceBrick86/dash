import React, { useState } from 'react'
import { ActionButtons, AddButton, DependentSelectBox, EditActionButton, PageDescription, PageHeading, PageWraper, ViewActionButton } from '../../../Components/Helper'
import { Table } from '../../../Components/Table'
import Model, { ConfirmationModel, ModelFooter } from '../../../Components/Models'
import { Link, useForm } from '@inertiajs/react'
import { useQueryClient } from '@tanstack/react-query'
import { route } from 'ziggy-js'
import { responseHandler } from '../../../config/utils'
import { ConfirmButton, Input, LoadingButtonText, MeasuredInput } from '../../../Components/Form'

const Main = () => {
    const [addPackage, setAddPackage] = useState(false)
    const [lockPackage, setLockPackage] = useState(null)

    return (
        <PageWraper>
            <PageHeading>Pack Units</PageHeading>
            <PageDescription>Pack produced batches itno final dispatchable units.</PageDescription>
            <div className='py-3'>
                <div className="py-3 flex items-center justify-end">
                    <AddButton onClick={() => setAddPackage(true)}>Add Package</AddButton>
                </div>
                <Table
                    name='packaging-units-table'
                    url={route('packaging.pack.table')}
                    columns={[
                        {label : "package"},
                        {label : "product"},
                        {label : "units"},
                        {label : "unit"},
                        {label : "total weight"},
                        {label : "action"},
                    ]}
                    renderer={(row) => <>
                        <td>{row.package_name}</td>
                        <td>{row.recipe.recipe_name}</td>
                        <td>{row.units}</td>
                        <td>{row.unit_size} {row.measurement.value}</td>
                        <td>{row.units * row.unit_size} {row.measurement.value}</td>
                        <td>
                            <ActionButtons>
                                {
                                    row.status == 1 &&
                                    <>
                                        <ConfirmButton onClick={() => setLockPackage(row.id)}/>
                                        <EditActionButton />
                                    </>
                                }
                                <Link href={route('packaging.pack.view', {packageId : row.id})}>
                                    <ViewActionButton />
                                </Link>
                            </ActionButtons>
                        </td>
                    </>}
                />
            </div>

            {
                addPackage &&
                <AddPackageUnits hideModel={() => setAddPackage(false)}/>
            }
            {
                lockPackage &&
                <ConfirmPackagingModel hideModel={() => setLockPackage(null)} packageUnitId={lockPackage}/>
            }
        </PageWraper>
    )
}

const ConfirmPackagingModel = ({hideModel = () => {}, packageUnitId}) => {
    const { post, processing } = useForm({
        packageUnitId
    })
    const queryClient = useQueryClient()

    return <ConfirmationModel
        message='You want to lock this package. After this you will be able to add new batches and modify this package.'
        confirmText={processing ? "Processing..." : "Confirm"}
        onConfirm={() => post(route('packaging.pack.lock'), responseHandler(hideModel, ['packaging-units-table'], queryClient))}
    />
}

const AddPackageUnits = ({hideModel = () => {}}) => {
    const {post, setData, data, processing} = useForm({
        product : "",
        unit_size : "",
        measurement : "",
        units : "",
    })
    const queryClient = useQueryClient()

    const addPackageUnits = () => {
        post(route('packaging.pack.add'), responseHandler(hideModel, queryClient, ['packaging-units-table']))
    }


    return <Model title='Add Packaging Units' hideModel={hideModel} modelClassName={'w-130'}>
        <div className="py-3">
            <DependentSelectBox label={'Product'} value={data.product} onChange={e => setData("product", e.target.value)} module={'recipe'} params={{folder : "Production"}} idColumn={'id'} valueColumn={['recipe_name', 'name']} className={'mb-3'}/>
            <MeasuredInput label={'Unit Size'} value={data.unit_size} unitValue={data.measurement} onChange={e => setData("unit_size", e.target.value)} onUnitChange={e => setData("measurement", e.target.value)} className={'mb-3'}/>
            <Input label={'Units'} value={data.units} onChange={e => setData("units", e.target.value)} className={'mb-3'}/>
        </div>
        <ModelFooter
            onCancel={hideModel}
            onConfirm={addPackageUnits}
            confirmChildren={processing ? <LoadingButtonText>Processing...</LoadingButtonText> : 'Add Package'}
        />
    </Model>
}

export default Main