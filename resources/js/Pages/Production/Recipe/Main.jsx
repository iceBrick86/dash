import React, { useState } from 'react'
import { ActionButtons, ActionButtonWrapper, AddButton, EditActionButton, LockActionButton, PageDescription, PageHeading, PageWraper, ViewActionButton } from '../../../Components/Helper'
import Model, { ConfirmationModel, ModelFooter } from '../../../Components/Models'
import { Input, LoadingButtonText, MeasuredInput, SecondaryButton } from '../../../Components/Form'
import { Link, useForm } from '@inertiajs/react'
import { Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import { handleMutationError, queryResponseHandler, responseHandler } from '../../../config/utils'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ActiveStatus, DeletedStatus, DisabledStatus } from '../../../Components/Status'
import axios from 'axios'
import { HugeiconsIcon } from '@hugeicons/react'
import { CircleLock01Icon } from '@hugeicons/core-free-icons'

const Main = () => {

    const [showAddRecipeModel, setShowAddRecipeModel] = useState(false)
    const [selectedRecipe, setSelectedRecipe] = useState(null)
    const queryClient = useQueryClient()

    const {mutate : lockRecipe} = useMutation({
        mutationFn : (payload) => axios.post(route('production.recipe.lock'), payload),
        onSuccess : (res) => queryResponseHandler(res, () => setShowAddRecipeModel(false), 'recipe-table', queryClient),
        onError : err => handleMutationError(err)
    })

    return (
        <PageWraper>
            <div>
                <PageHeading>Recipe</PageHeading>
                <PageDescription>Manage all your recipies here</PageDescription>
            </div>
            <div className="my-3 flex items-center justify-end">
                <AddButton onClick={() => setShowAddRecipeModel(true)}>Add Recipe</AddButton>
            </div>
            <Table
                name='recipe-table'
                url={route('production.get.recipe')}
                columns={[
                    {label : "Recipe"},
                    {label : "Name"},
                    {label : "Qty"},
                    {label : "Lifespan"},
                    {label : "Verified"},
                    {label : "Locked"},
                    {label : "Status"},
                    {label : "Action"},
                ]}
                toolbar={selectedRecipes => {
                    if(selectedRecipes.length == 1){
                        return <SecondaryButton onClick={() => {
                            lockRecipe({recipe_id : selectedRecipes[0]})
                        }}>
                            Lock Recipe
                        </SecondaryButton>
                    }
                }}
                renderer={(row) => <>
                    <td>{row.recipe_name}</td>
                    <td>{row.name}</td>
                    <td>{row.unit}</td>
                    <td>{row.lifespan}</td>
                    <td>{
                        row.verified ?
                            <ActiveStatus>Verified</ActiveStatus>    
                        : <DisabledStatus>Not Verified</DisabledStatus>
                    }</td>
                    <td>{
                        row.locked ?
                            <ActiveStatus>Locked</ActiveStatus>    
                        : <DisabledStatus>Development</DisabledStatus>    
                    }</td>
                    <td>{
                        row.status === 1?
                            <ActiveStatus />    
                        : row.status === 3 ?
                            <DeletedStatus>Rejected</DeletedStatus>
                        :<DisabledStatus>Verification</DisabledStatus>
                    }</td>
                    <td>
                        <ActionButtons>
                            
                            <Link href={route('production.recipe.view', {id : row.id})} >
                                <ViewActionButton />
                            </Link>
                            {
                                !row.locked ?
                                    <>
                                        <EditActionButton onClick={() => {
                                            setSelectedRecipe(row)
                                            setShowAddRecipeModel(true)
                                        }}/>
                                        <LockActionButton onClick={() => lockRecipe({recipe_id : row.id})}/>
                                    </>
                                : <span></span>
                            }
                        </ActionButtons>
                    </td>
                </>}
            />
            {
                showAddRecipeModel &&
                <AddRecipeModel recipe={selectedRecipe} hideModel={() => {
                    setSelectedRecipe(null)
                    setShowAddRecipeModel(false)
                }}/>
            }
        </PageWraper>
    )
}

const AddRecipeModel = ({hideModel, recipe}) => {

    const {data, setData, post, processing} = useForm({
        name : recipe?.name || "",
        unit : recipe?.unit || "",
        unit_measurement : recipe?.unit_measurement || "",
        lifespan : recipe?.lifespan || "",
        id : recipe?.id || ""
    })
    const queryClient = useQueryClient()

    const handleSubmit = () => {
        if(processing) return;

        post(route('production.recipe.store'), responseHandler(hideModel, 'recipe-table', queryClient))
    }

    return <Model title='Add New Recipe' hideModel={hideModel} modelClassName={'w-130'}>
        <div className="my-3">
            <Input id={'name'} name={'name'} label={'Name'} className={'mb-3'} value={data.name} onChange={e => setData("name", e.target.value)}/>
            <MeasuredInput id={'unit'} name={'unit'} label={'Qty'} className={'mb-3'} value={data.unit} onChange={e => setData("unit", e.target.value)} unitValue={data.unit_measurement} onUnitChange={e => setData("unit_measurement", e.target.value)}/>
            <Input id={'lifespan'} name={'lifespan'} label={'Lifespan (months)'} className={'mb-3'} value={data.lifespan} onChange={e => setData("lifespan", e.target.value)}/>
        </div>
        <ModelFooter
            onCancel={hideModel}
            onConfirm={handleSubmit}
            confirmChildren={ processing ? <LoadingButtonText>Processing...</LoadingButtonText> : "Confirm" }
        />
    </Model>
}

export default Main