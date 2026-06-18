import { useMutation, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import toast from "react-hot-toast"
import { route } from "ziggy-js"

const useDeleteAction = (routeName, queryKey) => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn : (id) => axios.delete(route(routeName, id)),
        onSuccess : (response, id) => {
            toast.success("Removed Successfully!")
            queryClient.invalidateQueries({queryKey : [queryKey]})
        },
        onError : (err) => {
            const msg = err.response?.data.message || "Something went wrong"
            toast.error(msg)
        }
    })
}

export default useDeleteAction