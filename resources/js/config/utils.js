import clsx from "clsx"
import toast from "react-hot-toast"
import { twMerge } from "tailwind-merge"

export const cn = (...args) => {
    return twMerge(clsx(args))
}

export const showErrors = (errors) => {
    Object.keys(errors).forEach(err => {
        toast.error(errors[err])
    })
}

export const handleMutationError = (err) => {
    if(err.response?.status === 422){
        showErrors(err.response.data.errors)
    }else{
        toast.error("Something went wrong!")
    }
}

export const convertToDate = (date) => {
    return new Date(date).toLocaleDateString("en-in", {
        day : "2-digit",
        month : "long",
        year : "numeric"
    }).replaceAll("/", "-")
} 

export const responseHandler = (hideModel, queryKey = null, queryClient, successMsg = "New field added successfully") => {
    return{
        onSuccess : (page) => {
            toast.success(page.props?.flash?.success || successMsg || "Success")
            hideModel()
            if(queryKey){
                queryClient.invalidateQueries([queryKey])
            }
        },
        onError : err => {
            showErrors(err)
        }
    }
}

export const queryResponseHandler = (respose, hideModel, queryKey = null, queryClient, successMsg) => {
    toast.success(respose.data?.success || successMsg || "Success")
    hideModel()
    if(queryKey){
        queryClient.invalidateQueries([queryKey])
    }
}

export const handleInertiaConfig = (queryClient, {
    message = "Success!",
    key = [],
    onFinish = () => {}
}) => (
    {
        onSuccess : (page) => {
            console.log(page);
            
            toast.success(message)
            if(key.length) queryClient.invalidateQueries({queryKey : key});
            onFinish()
        }
    }
)