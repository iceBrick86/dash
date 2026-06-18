import { useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import React, { useState } from 'react'
import { handleMutationError } from '../config/utils'
import Model, { ModelFooter } from './Models'
import { DependentSelectBox, LoadingSpinner, StepForm } from './Helper'
import { Input, Select, Textarea } from './Form'
import toast from 'react-hot-toast'

const AddTestModel = ({moduleId, hideModel = () => {}, queryKey, test, storeUrl}) => {
    const queryClient = useQueryClient()
    const [testData, setTestData] = useState({
        test_type : "Internal Test",
        test_name : "",
        test_method : "",
        test_vender : "",
        sample_qty_per_test : "",
        sample_measurement_unit : "",
        min_value : "",
        max_value : "",
        attachments : "",
        description : ""
    })

    const storeTest = useMutation({
        mutationFn : (payload) => axios.post(storeUrl, payload),
        onSuccess : () => {
            toast.success("New test added")
        },
        onError : (err) => {
            handleMutationError(err)
            console.log(err);
            
        }
    })

    return <Model title='Add Material Test' hideModel={hideModel} modelClassName={'w-150'}>
        <Select className={'mt-3'} id={'test_type'} name={'tets_type'} label={'Test Type'} options={["Internal Test", "External Test", "Visual Test", "Document Test"]} onChange={e => setTestData({...testData, test_type : e.target.value})}/>
        <div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-4">
                <Input id={'test'} name={'test_name'} label={'Test Name'} onChange={e => setTestData({...testData, test_name : e.target.value})} value={testData.test_name}/>
                {
                    ["Internal Test", "External Test"].includes(testData.test_type) &&
                    <>
                        <Input id={'test_method'} name={'test_method'} label={'Test Method'} onChange={e => setTestData({...testData, test_method : e.target.value})} value={testData.test_method}/>
                        
                        <Input id={'sample_qty_per_test'} name={'sample_qty_per_test'} label={'Sample Qty /Test'} onChange={e => setTestData({...testData, sample_qty_per_test : e.target.value})} value={testData.sample_qty_per_test}/>
                        <DependentSelectBox 
                            module={'dependency'}
                            params={{folder : "Warehouse", type : "measurement"}}
                            idColumn={'id'}
                            valueColumn={'value'}
                            label={'Sample Measurement Unit'}
                            onChange={e => setTestData({...testData, sample_measurement_unit : e.target.value})} value={testData.sample_measurement_unit}
                        />
                        <Input id={'min_value'} name={'min_value'} label={'Min Value'} onChange={e => setTestData({...testData, min_value : e.target.value})} value={testData.min_value}/>
                        <Input id={'max_value'} name={'max_value'} label={'Max Value'} onChange={e => setTestData({...testData, max_value : e.target.value})} value={testData.max_value}/>
                        {
                            testData.test_type === "External Test" &&
                            <DependentSelectBox 
                                module={'vender'}
                                params={{folder : "Warehouse", type : "test"}}
                                idColumn={'id'}
                                valueColumn={['first_name', 'last_name']}
                                label={"Test Vender"}
                                onChange={e => setTestData({...testData, test_vender : e.target.value})} value={testData.test_vender}
                            />
                        }
                    </>
                }
                {
                    testData.test_type !== "Visual Test" &&
                    <Input id={'attachments'} name={'attachments'} label={'Attachments (, seperated)'} onChange={e => setTestData({...testData, attachments : e.target.value})} value={testData.attachments}/>
                }
                <Textarea id={'description'} name={'description'} label={'Description'} className={'col-span-2'} onChange={e => setTestData({...testData, description : e.target.value})} value={testData.description}/>
            </div>
        </div>
        <ModelFooter
            onConfirm={async () => {
                await storeTest.mutateAsync({...testData, module_id : moduleId})
                hideModel()
                queryClient.invalidateQueries({queryKey : [...queryKey]})
            }}
            confirmChildren={
                storeTest.isPending ? <>
                    <LoadingSpinner className={'size-5'}/> Processing
                </>
                : "Confirm"
            }
            onCancel={hideModel}
        />
    </Model>
}

export default AddTestModel;