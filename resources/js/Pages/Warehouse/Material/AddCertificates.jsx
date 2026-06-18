import React from 'react'

const AddCertificates = ({data, setData, customFields}) => {
    return (
        <RenderCustomFields data={data} setData={setData} customFields={customFields} subModule='Certificates' />
    )
}

export default AddCertificates