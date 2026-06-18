import React from 'react'
import RenderCustomFields from '../../../Components/CustomField'
import { useQuery } from '@tanstack/react-query'
import { useForm } from '@inertiajs/react'
import { route } from 'ziggy-js'
import axios from 'axios'

const MaterialCertificates = ({materialId}) => {

    const { data: fields, isLoading, error } = useQuery({
        queryKey: ['materialCertificates', materialId],
        queryFn: async () => {
            const response = await axios.get(route('warehouse.material.field.values'), {
                params: {
                    module: 'warehouse_material',
                    sub_module: 'certificates',
                    entity: materialId
                }
            });
            return response.data;
        },
        enabled: !!materialId,
    });

    if (isLoading) return <div>Loading certificates...</div>;

    if(error)
        console.error(error);
        

    if (error) return <div>Error loading certificates.</div>;

    return (
        <div>
            <RenderCustomFields fields={fields} />
        </div>
    )
}

export default MaterialCertificates