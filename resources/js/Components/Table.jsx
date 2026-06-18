import { HugeiconsIcon } from "@hugeicons/react"
import { Checkbox, Input } from "./Form"
import { ArrowLeft01Icon, ArrowRight01Icon, Clock01Icon, Mail01Icon, PhoneCall } from "@hugeicons/core-free-icons"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import React, { useEffect, useState } from "react"
import { cn } from "../config/utils"

export const Table = ({checkbox = true, searching = true, header = true, footer = true, columns = [], url, params = [], name = 'query', searchPlaceholder = 'Search', renderer = () => {}, pseudoData = [], toolbar = () => {}}) => {
    const [page, setPage] = useState(1)
    const [search, setSearch] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [selectedIds, setSelectedIds] = useState([])

    useEffect(() => {
        const timer = setTimeout(() => { setDebouncedSearch(search) }, 500);
        return () => clearTimeout(timer)
    }, [search])

    const flattenedParams = params.reduce((acc, p) => ({...acc, ...p}), {})
    
    const toggleSelection = (id) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(item => item != id) : [...prev, id]
        )
    }

    const toggleAll = (id) => {
        if (selectedIds.length === tableData?.data?.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(tableData?.data?.map(d => d.id));
        }
    }

    const { data, isLoading } = useQuery({
        queryKey : [name, url, page, debouncedSearch, pseudoData, JSON.stringify(params)],
        queryFn : async () => await axios.get(url, {
            params : {
                page : page,
                search : debouncedSearch,
                ...flattenedParams
            }
        }).then(res => res.data),
        enabled : !!url,
    })

    const tableData = data || (Array.isArray(pseudoData) ? { data : pseudoData } : pseudoData)

    useEffect(() => { setPage(1) }, [debouncedSearch])

    return <div className="border border-gray-300 rounded-xl">
        {
            header &&
            <div className='flex justify-between items-center p-4 border-b-gray-300'>
                <div className="flex gap-3 items-center">
                    {
                        searching ? 
                            <Input id={'search'} value={search} onChange={e => setSearch(e.target.value)} label={searchPlaceholder} className={'m-0'}/>
                        : <span></span>
                    }
                    {selectedIds.length > 0 && (
                        <div className="flex items-center gap-4">
                            {toolbar(selectedIds)}
                        </div>
                    )}
                </div>
                <p className='text-xs text-gray-600'>
                    Showing <span className='px-1 py-0.5 bg-gray-200 rounded font-semibold'>{tableData?.from || 0}</span>
                    to <span className='px-1 py-0.5 bg-gray-200 rounded font-semibold'>{tableData?.to || 0}</span>
                    of <span className='font-semibold'>{tableData?.total || 0}</span> results</p>
            </div>
        }
        <table className='w-full table'>
            <thead>
                <tr>
                    {
                        checkbox && 
                        <th><Checkbox
                            checked={selectedIds.length === tableData?.data?.length && selectedIds.length > 0} 
                            onChange={toggleAll} 
                        /></th>
                    }
                    {
                        columns.map((column, idx) => <th key={idx}>{column.label}</th>)
                    }
                </tr>
            </thead>
            <tbody>
                {
                    isLoading ? (
                        <tr>
                            <td colSpan={columns.length + checkbox} className="p-10 text-center text-gray-400">Loading...</td>
                        </tr>
                    ) : 
                    tableData?.data?.map((data, index) => (
                        <tr key={data.id || index}>
                            { checkbox && <td>
                                <Checkbox
                                    id={data.id}
                                    checked={selectedIds.includes(data.id)} 
                                    onChange={() => toggleSelection(data.id)}
                                />
                            </td> }
                            {renderer(data)}
                        </tr>
                    ))
                }
            </tbody>
        </table>
        {
            footer &&
            <div className="flex items-center justify-end gap-3 m-3">
                <button className="flex items-center gap-2 px-2 py-2 bg-gray-50 cursor-pointer text-gray-600 text-sm rounded">
                    <HugeiconsIcon size={14} icon={ArrowLeft01Icon}/>
                    Prev
                </button>
                {
                    // first index

                    //last 2 index if pages are greater then 4 othersize all pages
                }
                <button className="flex items-center gap-2 px-2 py-2 bg-gray-50 cursor-pointer text-gray-600 text-sm rounded">
                    Next
                    <HugeiconsIcon size={14} icon={ArrowRight01Icon}/>
                </button>
            </div>
        }
    </div>
}


const Fleet = () => {
    return <>
        <tr>      
            <td>
                <Checkbox id='row-1'/>
            </td>
            <td>
                <div className="flex gap-3">
                    <div className="size-10 bg-gray-300 rounded-full">

                    </div>
                    <div>
                        <h6 className='text-sm font-medium'>Roshan Singh</h6>
                        <p className='flex gap-2 items-center text-xs text-gray-500'>
                            <HugeiconsIcon size={14} icon={Clock01Icon}/> 31 Jan 2026
                        </p>
                    </div>
                </div>
            </td>
            <td>
                <h5 className='font-medium flex gap-2 items-center mb-1'>
                    <HugeiconsIcon size={14} icon={Mail01Icon}/>
                    <span>this@that.com</span>
                </h5>
                <h5 className='font-medium flex gap-2 items-center'>
                    <HugeiconsIcon size={14} icon={PhoneCall}/>
                    <span>1234567890</span>
                </h5>
            </td>
            <td>
                <p className='text-center'>Product</p>
            </td>
            <td>
                <div className="flex justify-center">
                    <p className='px-2 py-0.1 text-xs border border-green-500 bg-green-100 text-green-500 rounded-full flex items-center gap-1'> <span className='size-1 rounded-full bg-green-500 block'></span> Active</p>
                </div>
            </td>
            <td></td>
        </tr>
    </>
}

export const DataTable = ({columns = [], data = []}) => {
    return <table className="w-full">
        {
            columns.length > 0 &&
            <thead>
                <tr>
                    {
                        columns.map((column, idx) => <td className="text-sm py-2" key={idx}>{columns}</td>)
                    }
                </tr>
            </thead>
        }
        <tbody>
            {
                data.map((item, idx) => (
                    <tr key={idx}>
                        {
                            item.map((dt, ind) => (
                                <td className={cn(ind == 0 ? "text-left" : "text-right text-gray-500", "py-2 text-xs")} key={ind}>{dt}</td>
                            ))
                        }
                    </tr>
                ))
            }
        </tbody>
    </table>
}