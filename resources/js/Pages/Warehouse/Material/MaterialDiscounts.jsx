import React, { useState } from 'react'
import { AddButton } from '../../../Components/Helper'
import { Table } from '../../../Components/Table'
import { route } from 'ziggy-js'
import AddDiscountModel from './AddDiscountModel'

const MaterialDiscounts = ({materialId, discounts, setDiscounts = () => {}, editable = false}) => {
    const [showAddDiscountModel, setShowAddDiscountModel] = useState(false)

    return <div>
        {
            editable &&
            <div className='flex items-center justify-between py-3'>
                <span></span>
                <AddButton onClick={() => setShowAddDiscountModel(true)}>Add Level</AddButton>
            </div>
        }
        <Table
            url={route('warehouse.get.material.discounts')}
            params={[{material_id : materialId}]}
            name='material-discounts-table'
            pseudoData={discounts}
            columns={[
                {label : "Level"},
                {label : "Min Units"},
                {label : "Max Units"},
                {label : "Base Price"},
                {label : "Discount"},
                {label : "Discounted Price"},
            ]}
            renderer={(row) => <>
                <td>{row.level}</td>
                <td>{row.min_units}</td>
                <td>{row.max_units}</td>
                <td>{row.base_price}</td>
                <td>{row.discount_percentage} %</td>
                <td>{row.base_price - ( (row.base_price / 100 ) * row.discount_percentage )}</td>
            </>}
        />
        {
            showAddDiscountModel &&
            <AddDiscountModel materialId={materialId} hideModel={() => setShowAddDiscountModel(false)}/>
        }
    </div>
}

export default MaterialDiscounts