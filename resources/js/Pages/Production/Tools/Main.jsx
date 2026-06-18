import React, { useState } from 'react'
import { ActionButtons, AddButton, DependentSelectBox, EditActionButton, PageDescription, PageHeading, PageWraper } from '../../../Components/Helper'
import Tabs from '../../../Components/Tabs'
import { Table } from '../../../Components/Table'
import Model, { ModelFooter } from '../../../Components/Models'
import { FormBuilder, Input, LoadingButtonText, MeasuredInput, Textarea } from '../../../Components/Form'
import { useForm } from '@inertiajs/react'
import { route } from 'ziggy-js'
import { convertToDate, responseHandler } from '../../../config/utils'
import { useQueryClient } from '@tanstack/react-query'
import { ActiveStatus, DisabledStatus } from '../../../Components/Status'

const Main = () => {
    return (
        <PageWraper>
            <Tabs tabs={{
                tools : <ToolsTab />,
                category : <CategoryTab />,
            }}/>
           
        </PageWraper>
    )
}

const ToolsTab = () => {

    const [showAddToolModel, setShowAddToolModel] = useState(false)
    const [selectedTool, setSelectedTool] = useState(null)

    return <>
        <div>
            <PageHeading>Tools</PageHeading>
            <PageDescription>Manage and add new tools here.</PageDescription>
        </div>
        <div className="flex justify-end my-3">
            <AddButton onClick={() => setShowAddToolModel(true)}>Add Tool</AddButton>
        </div>
        <Table
            name='tool-table'
            url={route('production.get.tools')}
            columns={[
                {label : "Name"},
                {label : "Category"},
                {label : "Model"},
                {label : "Company"},
                {label : "User"},
                {label : "Since"},
                {label : "Action"},
            ]}
            renderer={row => <>
                <td>{row.name}</td>
                <td>{row.category?.name}</td>
                <td>{row.model}</td>
                <td>{row.company}</td>
                <td>{row.user?.name}</td>
                <td>{convertToDate(row.created_at)}</td>
                <td>
                    <ActionButtons>
                        <EditActionButton onClick={() => {
                            setSelectedTool(row)
                            setShowAddToolModel(true)
                        }}/>
                    </ActionButtons>
                </td>
            </>}
        />
        {
            showAddToolModel &&
            <AddToolModel
                tool={selectedTool}
                hideModel={() => {
                setShowAddToolModel(false)
                setSelectedTool(null)
            }}/>
        }
    </>
}

const AddToolModel = ({hideModel, tool}) => {
    const {data, setData, post, processing} = useForm({
        name : tool?.name || "",
        id : tool?.id,
        category : tool?.category || "",
        company : tool?.company || "",
        model : tool?.model || "",
        min_capacity : tool?.min_capacity || "",
        min_capacity_unit : tool?.min_capacity_unit || "",
        max_capacity : tool?.max_capacity || "",
        max_capacity_unit : tool?.max_capacity_unit || "",
        user : tool?.user || "",
        units : tool?.units || 1,
        remark : tool?.remark || ""
    })

    const queryClient = useQueryClient()

    const handleSubmit = () => {
        if(processing) return;

        post(route('production.tools.store'), responseHandler(hideModel, 'tool-category-table', queryClient))
    }

    return <Model title='Add New Tool' hideModel={hideModel} modelClassName={'w-150'}>
        <div className='my-3'>
            <DependentSelectBox  module={'ToolCategory'} params={{folder : "Production", status : 1}} valueColumn={'name'} idColumn={'id'} className={'mb-3'} label={"Category"} value={data.category} onChange={e => setData("category", e.target.value)}/>
            <div className="grid grid-cols-2 gap-3">
                <Input id={'name'} name={'name'} label={'Name'} value={data.name} className={'mb-3'} onChange={e => setData("name", e.target.value)}/>
                <Input id={'units'} name={'units'} label={'Units'} type='number' value={data.units} className={'mb-3'} onChange={e => setData("units", e.target.value)}/>
            </div>
            <Input id={'company'} name={'company'} label={'Company'} value={data.company} className={'mb-3'} onChange={e => setData("company", e.target.value)}/>
            <Input id={'model'} name={'model'} label={'Model'} value={data.model} className={'mb-3'} onChange={e => setData("model", e.target.value)}/>
            <MeasuredInput id={'minCapacity'} name={'minCapacity'} label={'Min Capacity'} className={'mb-3'} value={data.min_capacity} onChange={e => setData("min_capacity", e.target.value)} unitValue={data.min_capacity_unit} onUnitChange={e => setData("min_capacity_unit", e.target.value)} />
            <MeasuredInput id={'maxCapacity'} name={'maxCapacity'} label={'Max Capacity'} className={'mb-3'} value={data.max_capacity} onChange={e => setData("max_capacity", e.target.value)} unitValue={data.max_capacity_unit} onUnitChange={e => setData("max_capacity_unit", e.target.value)} />
            <DependentSelectBox module={'user'} params={{is_super_admin : 0}} idColumn={'id'} valueColumn={'name'}  className={'mb-3'} label={"User"} value={data.user} onChange={e => setData("user", e.target.value)} />
            <Textarea id={'remark'} name={'remark'} label={'Remark'} value={data.remark} onChange={e => setData("remark", e.target.value)}/>
        </div>
        <ModelFooter
            confirmChildren={
                processing ? <LoadingButtonText>Processing</LoadingButtonText> : "Confirm"
            }
            onConfirm={handleSubmit}
            onCancel={hideModel}
        />
    </Model>
}

const CategoryTab = () => {

    const [showAddCatgoryModell, setShowAddCatgoryModel] = useState(false)
    const [selectedCategory, setSelectedCategory] = useState(null)

    return <>
        <div>
            <PageHeading>Categories</PageHeading>
            <PageDescription>Create categories to manage all your tools efficiently</PageDescription>
        </div>
        <div className="flex justify-end my-3">
            <AddButton onClick={() => setShowAddCatgoryModel(true)}>Add Category</AddButton>
        </div>
        <Table
            name='tool-category-table'
            url={route('production.get.tools.category')}
            columns={[
                {label : "Category"},
                {label : "Status"},
                {label : "Created At"},
                {label : "Actions"},
            ]}
            renderer={row => <>
                <td>{row.name}</td>
                <td>{
                    row.status === 1 ?
                        <ActiveStatus />
                    : <DisabledStatus />    
                }</td>
                <td>{convertToDate(row.created_at)}</td>
                <td>
                    <ActionButtons>
                        <EditActionButton onClick={() => {
                            setSelectedCategory(row)
                            setShowAddCatgoryModel(true)
                        }}/>
                    </ActionButtons>
                </td>
            </>}
        />

        {
            showAddCatgoryModell &&
            <AddCategoryModel
                category={selectedCategory}
                hideModel={() => {
                setShowAddCatgoryModel(false)
                setSelectedCategory(null)
            }}/>
        }
    </>
}

const AddCategoryModel = ({hideModel, category}) => {

    const {data, setData, post, processing} = useForm({
        name : category?.name || "",
        id : category?.id
    })

    const queryClient = useQueryClient()

    const handleSubmit = () => {
        if(processing) return;

        post(route('production.tools.category.store'), responseHandler(hideModel, 'tool-category-table', queryClient))
    }

    return <Model title='Add New Category' hideModel={hideModel}>
        <div className='my-3'>
            <Input id={'name'} name={'name'} label={'Name'} value={data.name} onChange={e => setData("name", e.target.value)}/>
        </div>
        <ModelFooter
            confirmChildren={
                processing ? <LoadingButtonText>Processing</LoadingButtonText> : "Confirm"
            }
            onConfirm={handleSubmit}
            onCancel={hideModel}
        />
    </Model>
} 

export default Main