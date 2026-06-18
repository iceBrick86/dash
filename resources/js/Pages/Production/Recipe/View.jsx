import React, { useEffect, useState } from 'react'
import { AddButton, BackButton, DependentSelectBox, PageWraper } from '../../../Components/Helper'
import ViewHeader from '../../../Components/ViewHeader'
import { convertToDate, responseHandler, showErrors } from '../../../config/utils'
import Card, { CardTable } from '../../../Components/Card'
import { ActiveStatus, DeletedStatus, DisabledStatus } from '../../../Components/Status'
import { SecondaryTabs } from '../../../Components/Tabs'
import { Table } from '../../../Components/Table'
import { Input, LoadingButtonText } from '../../../Components/Form'
import { useForm } from '@inertiajs/react'
import { route } from 'ziggy-js'
import toast from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'
import AddTestModel from '../../../Components/TestModel'

const View = ({recipe}) => {
    return (
        <PageWraper>
            <BackButton href={'../'}/>
            <ViewHeader title={recipe.name} className={'bg-green-500 text-white'}>
                <p className='text-gray-600 text-xs'>{convertToDate(recipe.created_at)}</p>
            </ViewHeader>
            <div className="grid grid-cols-3 gap-5">
                <div className='flex flex-col gap-3'>
                    <Card title={'Recipe'}>
                        <CardTable
                            row={[
                                ["Name", recipe.name],
                                ["Unit", recipe.unit],
                                ["Lifespan", recipe.lifespan + " Months"],
                                ["Verified", recipe.verified ? <ActiveStatus>Verified</ActiveStatus> : <DisabledStatus>Not Verified</DisabledStatus>],
                                ["Locked", recipe.locked ? <ActiveStatus>Locked</ActiveStatus> : <DisabledStatus>Development</DisabledStatus>],
                                ["Status", recipe.status ?
                                        <ActiveStatus />    
                                    : recipe.status === 3 ?
                                        <DeletedStatus>Rejected</DeletedStatus>
                                    :<DisabledStatus>Verification</DisabledStatus>],
                            ]}
                        />
                    </Card>
                    <Card title={'Owner'}>
                        <CardTable
                            row={[
                                ["Name", recipe.recipe_owner?.name],
                                ["Email", recipe.recipe_owner?.email]
                            ]}
                        />
                    </Card>
                </div>
                <div className="col-span-2">
                    <SecondaryTabs
                        tabs={{
                            BOM : <BillOfMaterial recipeId={recipe.id} edit={!recipe.locked}/>,
                            BOT : <BillOfTool recipeId={recipe.id} edit={!recipe.locked}/>,
                            Test : <RecipeTests recipeId={recipe.id} edit={!recipe.locked}/>,
                            Share : <RecipeAccess recipeId={recipe.id}/>,
                        }}
                    />
                </div>
            </div>
        </PageWraper>
    )
}

const BillOfMaterial = ({recipeId, edit}) => {

    const {data, setData, post, resetAndClearErrors, wasSuccessful, processing} = useForm({
        recipe_id : recipeId,
        material_id : "",
        percentage : ""
    })
    const queryClient = useQueryClient()
    const handleSubmit = () => {
        if(processing) return;

        post(route('production.recipe.material.store'), {
            onSuccess : page => {
                toast.success(page.props?.flash?.success || "Success")
                queryClient.invalidateQueries({queryKey : ['bill-of-materials-table']})
            },
            onError : err => showErrors(err)
        })
    }

    useEffect(() => {
        if(wasSuccessful){
            resetAndClearErrors("material_id", "percentage")
        }
    }, [wasSuccessful])


    return <div>
        {
            edit &&
            <div className="flex items-center justify-between py-5 bg-white px-3 mb-5 rounded-lg">
                <div className="grid grid-cols-2 gap-3">
                    <DependentSelectBox id={'Material'} name={'material'} label={'material'} module={'material'} params={{folder : "Warehouse"}} idColumn={'id'} valueColumn={['name']} value={data.material_id} onChange={e => setData("material_id", e.target.value)}/>
                    <Input id={'percentage'} name={'percentage'} label={'Percentage %'} value={data.percentage} onChange={e => setData("percentage", e.target.value)}/>
                </div>
                <AddButton onClick={handleSubmit}>{
                    processing ? <LoadingButtonText>Processing...</LoadingButtonText> : "Add Material"
                }</AddButton>
            </div>
        }
        <Table
            name='bill-of-materials-table'
            url={route('production.get.recipe.materials', {id : recipeId})}
            columns={[
                {label : "Material"},
                {label : "Percent"},
                {label : "Qty"},
                {label : "Action"},
            ]}
            renderer={row => <>
                <td>{row.material.name}</td>
                <td>{row.percentage}</td>
                <td>{(row.percentage * row.material?.unit_weight) / 100} {row.material.weighing_unit?.value}</td>
                <td></td>
            </>}
        />
    </div>
}

const BillOfTool = ({recipeId, edit}) => {
    const {data, setData, post, processing} = useForm({
        recipe_id : recipeId,
        tool_id : "",
    })
    const queryClient = useQueryClient()

    const handleSubmit = () => {
        if(processing) return;

        post(route('production.recipe.tool.store'), {
            onSuccess : page => {
                toast.success(page.props?.flash?.success || "Success")
                queryClient.invalidateQueries({queryKey : ['bill-of-tools-table']})
            },
            onError : err => showErrors(err)
        })
    }

    return <div>
        {
            edit &&
            <div className="flex items-center justify-between py-5 bg-white px-3 mb-5 rounded-lg">
                <div className="w-80">
                    <DependentSelectBox id={'tool'} name={'tool'} label={'Tool'} module={'ProductionTool'} params={{folder : "Production"}} idColumn={'id'} valueColumn={['name']} value={data.tool_id} onChange={e => setData("tool_id", e.target.value)}/>
                </div>
                <AddButton onClick={handleSubmit}>{
                    processing ? <LoadingButtonText>Processing...</LoadingButtonText> : "Attach Tool"
                }</AddButton>
            </div>
        }
        <Table
            name='bill-of-tools-table'
            url={route('production.get.recipe.tools')}
            params={[{recipe_id : recipeId}]}
            columns={[
                {label : "Tool"},
                {label : "Model"},
                {label : "Capacity"},
                {label : "Action"},
            ]}
            renderer={row => <>
                <td>{row.name}</td>
                <td>{row.model}</td>
                <td>{row.min_capacity + ' ' + row.min_capacity_measurement_unit?.value} - { row.max_capacity + ' ' + row.min_capacity_measurement_unit?.value}</td>
                <td></td>
            </>}
        />
    </div>
}

const RecipeAccess = ({recipeId}) => {

    const {data, setData, post, processing} = useForm({
        recipe_id : recipeId,
        user_id : "",
    })
    const queryClient = useQueryClient()

    const handleSubmit = () => {
        if(processing) return;

        post(route('production.recipe.share'), responseHandler(() => {}, 'recipe-access-table', queryClient))
    }


    return <div>
        <div className="flex items-center justify-between py-5 bg-white px-3 mb-5 rounded-lg">
            <div className="w-80">
                <DependentSelectBox id={'user'} name={'user'} label={'User'} module={'user'} params={{relation : { roles : { slug : "Operational Admin"}}}} idColumn={'id'} valueColumn={['name']} value={data.user_id} onChange={e => setData("user_id", e.target.value)}/>
            </div>
            <AddButton onClick={handleSubmit}>{
                processing ? <LoadingButtonText>Processing...</LoadingButtonText> : "Share Recipe"
            }</AddButton>
        </div>
        <Table
            name='recipe-access-table'
            url={route('production.get.recipe.user')}
            params={[{recipe_id : recipeId}]}
            columns={[
                {label : "User"},
                {label : "Role"},
                {label : "Email"},
                {label : "Action"},
            ]}
            renderer={row => <>
                <td>{row.name}</td>
                <td>{row.roles[0]?.slug}</td>
                <td>{row.email}</td>
                <td></td>
            </>}
        />
    </div>
}

const RecipeTests = ({recipeId, edit}) => {

    const [showAddTestModel, setShowAddTestModel] = useState(false)

    return <div>
        {
            edit &&
            <div className="flex items-center justify-end py-5">
                <AddButton onClick={() => setShowAddTestModel(true)}>Add Test</AddButton>
            </div>
        }
        <Table
            name='recipe-test-table'
            url={route('production.get.recipe.tests')}
            params={[{recipe_id : recipeId}]}
            columns={[
                {label : "Test Type"},
                {label : "Test Name"},
                {label : "Test Method"},
                {label : "Added At"},
                {label : "Action"},
            ]}
            renderer={(row) => <>
                <td>{row.test_type}</td>
                <td>{row.test_name}</td>
                <td>{row.test_method}</td>
                <td>{convertToDate(row.created_at)}</td>
                <td></td>
            </>}
        />

        {
            showAddTestModel &&
            <AddTestModel moduleId={recipeId} hideModel={() => setShowAddTestModel(false)} queryKey={['recipe-test-table']} storeUrl={route('production.recipe.test.store')}/>
        }
    </div>
}

export default View