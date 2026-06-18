import React, { useState } from 'react'
import { route } from 'ziggy-js'
import { AddButton, DependentSelectBox } from '../../../Components/Helper'
import { Table } from '../../../Components/Table'
import AddTestModel from './AddTestModel'

const MaterialTests = ({materialId, tests, setTests = () => {}, editable = true}) => {
    const [showAddTestModel, setShowAddTestModel] = useState(false)

    return <div>
        {
            editable &&
            <div className='flex items-center justify-between py-3'>
                <span></span>
                <AddButton onClick={() => setShowAddTestModel(true)}>Add Test</AddButton>
            </div>
        }
        <Table
            name='material-test-table'
            url={route('warehouse.get.material.tests')}
            params={[{material_id : materialId}]}
            pseudoData={tests}
            columns={[
                {label : "Test Type"},
                {label : "Test Name"},
                {label : "Test Method"},
                {label : "Attachments"},
                {label : "Sample Qty /Test"},
                {label : "Range"},
                {label : "Description"},
            ]}
            renderer={(row) => <>
                <td>{row.test_type}</td>
                <td>{row.test_name}</td>
                <td>{row.test_method}</td>
                <td>{row.attachments}</td>
                <td>{row.sample_qty_per_test}</td>
                <td>{row.min}</td>
                <td>{row.description}</td>
            </>}
        />
        {
            showAddTestModel &&
            <AddTestModel materialId={materialId} hideModel={() => setShowAddTestModel(false)}/>
        }
    </div>
}

export default MaterialTests