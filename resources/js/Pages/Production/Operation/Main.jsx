import React, { useRef, useState } from 'react'
import { ActionButtons, PageDescription, PageHeading, PageWraper } from '../../../Components/Helper'
import { Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import Tabs from '../../../Components/Tabs'
import { useForm } from '@inertiajs/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { handleMutationError, queryResponseHandler, responseHandler, showErrors } from '../../../config/utils'
import { ConfirmButton, RejectButton } from '../../../Components/Form'
import { ConfirmationModel } from '../../../Components/Models'

const Main = () => {

    return (
        <PageWraper>
            <Tabs tabs={{
                'Recipe' : <RecipeVerification />,
                'Production Order' : <ProductionVerification />
            }}/>
        </PageWraper>
    )
}

const RecipeVerification = () => {

    const [recipeId, setRecipeId] = useState(null)
    const action = useRef(null)

    return <>
        <div className='py-5'>
            <PageHeading>Recipe</PageHeading>
            <PageDescription>All recipe veification requests here</PageDescription>
        </div>
        <Table
            name='recipe-table'
            url={route('production.operation.recipe.new')}
            columns={[
                {label : "Name"},
                {label : "Qty"},
                {label : "Lifespan"},
                {label : "Request From"},
                {label : "Action"},
            ]}
            renderer={(row) => <>
                <td>{row.name}</td>
                <td>{row.unit}</td>
                <td>{row.lifespan}</td>
                <td>{row.recipe_owner?.name}</td>
                <td>
                    <ActionButtons>
                        <ConfirmButton onClick={() => {
                            setRecipeId(row.id)
                            action.current = "verify"
                        }}/>
                        <RejectButton onClick={() => {
                            setRecipeId(row.id)
                            action.current = 'reject'
                        }}/>
                    </ActionButtons>
                </td>
            </>}
        />
        {
            recipeId &&
            <VerificationModel hideModel={() => setRecipeId(null)} fromTab={"recipe"} entityId={recipeId} action={action.current} tableKey={'recipe-table'}/>
        }
    </>
}


const ProductionVerification = () => {

    const [productionOrderId, setProductionOrderId] = useState(null)
    const action = useRef(null)

    return <>
        <div className='py-5'>
            <PageHeading>Production Order Verification</PageHeading>
            <PageDescription>All production veification requests here</PageDescription>
        </div>
        <Table
            name='recipe-table'
            url={route('production.get.operation.production')}
            columns={[
                {label : "OFN"},
                {label : "Qty"},
                {label : "Product"},
                {label : "Request From"},
                {label : "Action"},
            ]}
            renderer={(row) => <>
                <td>{row.order_form_number}</td>
                <td>{row.qty}</td>
                <td>{row.ordered_product.recipe_name}</td>
                <td>{row.order_owner?.name}</td>
                <td>
                    <ActionButtons>
                        <ConfirmButton onClick={() => {
                            setProductionOrderId(row.id)
                            action.current = "verify"
                        }}/>
                        <RejectButton onClick={() => {
                            setProductionOrderId(row.id)
                            action.current = 'reject'
                        }}/>
                    </ActionButtons>
                </td>
            </>}
        />
        {
            productionOrderId &&
            <VerificationModel hideModel={() => setProductionOrderId(null)} fromTab={"production"} entityId={productionOrderId} action={action.current} tableKey={'recipe-table'}/>
        }
    </>
}

const VerificationModel = ({hideModel, fromTab, entityId, action, tableKey}) => {

    const queryClient = useQueryClient()
    const { mutate : verificationAction, isPending } = OperationAction(hideModel, tableKey, queryClient)
    

    return <ConfirmationModel
        hideModel={hideModel}
        message={`You want to ${action} this ${fromTab}`}
        onConfirm={() => verificationAction({modelId : entityId, model: fromTab, action})}
        processing={isPending}
        confirmText={action}
    />  
}

const OperationAction = (hideModel, tableKey, queryClient) => {
    return useMutation({
        mutationFn : (payload) => {
            return axios.post(route('production.operation.action'), payload)
        },
        onSuccess : (res) => queryResponseHandler(res, hideModel, tableKey || '', queryClient),
        onError : err => {
            handleMutationError(err)
            console.log(err);
        }
    })
} 

export default Main