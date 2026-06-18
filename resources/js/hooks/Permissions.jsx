import { usePage } from "@inertiajs/react";

export function useCan(permission){
    const { auth } = usePage().props

    if(!auth.user) return false;
    if(auth.user.role === "master admin") return true;
    if(permission === "") return true;

    return auth.user.permissions.includes(permission)
}