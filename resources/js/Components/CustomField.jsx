import React from 'react'
import { Input, Select, Textarea } from "./Form"
import { cn } from '../config/utils';

const RenderCustomFields = ({customFields = [], data, className, subModule = "", setData = () => {}}) => {
    
    return customFields.map(field => {
        if(subModule === field.sub_module){
            const fieldKey = `custom_${field.name}`

            switch (field.type){
                case 'textarea':
                    return <Textarea
                        className={cn("m-0", className)}
                        key={field.id}
                        label={field.name}
                        placeholder={field.placeholder}
                        value={data[field.name]}
                        onChange={e => setData(fieldKey, e.target.value)}
                        required={field.is_mandarory}
                    />;
                case 'select' :
                    return <Select 
                        className={cn("m-0", className)}
                        key={field.id}
                        label={field.name}
                        options={JSON.parse(field.options || '[]')}
                        value={data[fieldKey]}
                        onChange={val => setData(fieldKey, val)}
                    />;
                default: // text, number, tel, url, etc.
                    return <Input
                        className={cn("m-0", className)}
                        key={field.id}
                        type={field.type}
                        label={field.name}
                        placeholder={field.placeholder}
                        value={field.type === "file" ? "" : data[fieldKey]}
                        onChange={e => {
                            if(field.type === "file"){
                                setData(fieldKey, e.target.files[0])
                            }else{
                                setData(fieldKey, e.target.value)
                            }
                        }}
                        required={field.is_mandatory}
                    />;
            }
        }
    })
}

export default RenderCustomFields

export const AppendCustomFields = (fields, customFields = []) => {
    return {
        ...fields,
        ...customFields.reduce((acc, field) => {
            acc[`custom_${field.name}`] = field.default_value || "";
            return acc;
        }, {})
    }
}