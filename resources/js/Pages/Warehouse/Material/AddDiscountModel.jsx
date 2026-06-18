import { useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import React, { useState } from 'react'
import toast from 'react-hot-toast'
import Model, { ModelFooter } from '../../../Components/Models'
import { FormBuilder } from '../../../Components/Form'
import { LoadingSpinner } from '../../../Components/Helper'

const AddDiscountModel = ({materialId, hideModel = () => {}}) => {
    const queryClient = useQueryClient()
    const [discountData, setDiscountData] = useState({
        min_units : "",
        max_units : "",
        base_price : "",
        discount_percentage : "",
        currency : ""
    })

    const storeDiscount = useMutation({
        mutationFn : (payload) => axios.post(route('warehouse.material.discount.store'), payload),
        onSuccess : () => {
            toast.success("New discount added")
        },
        onError : (err) => handleMutationError(err)
    })

    return <Model title='Add Discount Level' hideModel={hideModel} modelClassName={'w-150'}>
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-4">
            <FormBuilder 
                builder={[
                    { tag : "input", type: "number", id : "min_units", name: "min_units", label : "Min Units", value : discountData.min_units, onChange : (e) => setDiscountData({...discountData, min_units : e.target.value}) },
                    { tag : "input", type: "number", id : "max_units", name: "max_units", label : "Max Units", value : discountData.max_units, onChange : (e) => setDiscountData({...discountData, max_units : e.target.value}) },
                    { tag : "input", type: "number", id : "base_price", name: "base_price", label : "Base Price", value : discountData.base_price, onChange : (e) => setDiscountData({...discountData, base_price : e.target.value}) },
                    { tag : "input", type: "number", id : "discount_percentage", name: "discount_percentage", label : "Discount Percentage (%)", value : discountData.discount_percentage, onChange : (e) => setDiscountData({...discountData, discount_percentage : e.target.value}) },
                    { tag : "input", id : "currency", name: "currency", label : "Currency Symbol", value : discountData.currency, onChange : (e) => setDiscountData({...discountData, currency : e.target.value}) },
                ]}
            />
        </div>
        <ModelFooter 
            onConfirm={async () => {
                await storeDiscount.mutateAsync({...discountData, material_id : materialId})
                hideModel()
                queryClient.invalidateQueries({queryKey : ['material-discounts-table']})
            }}
            confirmChildren={
                storeDiscount.isPending ? <>
                    <LoadingSpinner className={'size-5'}/> Processing
                </>
                : "Confirm"
            }
        />
    </Model>
}

export default AddDiscountModel