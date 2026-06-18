import React, { useEffect, useState } from 'react'
import { ActionButtons, AddButton, DeleteActionButton, DependentSelectBox, PageDescription, PageHeading } from '../../../Components/Helper'
import { Table } from '../../../Components/Table'
import { HugeiconsIcon } from '@hugeicons/react'
import { AddIcon, MoreHorizontalCircle01Icon } from '@hugeicons/core-free-icons'
import Model, { DeleteConfirmationModel, ModelFooter } from '../../../Components/Models'
import { Checkbox, FormBuilder, LoadingButtonText } from '../../../Components/Form'
import { useForm } from '@inertiajs/react'
import { route } from 'ziggy-js'
import toast from 'react-hot-toast'
import { showErrors } from '../../../config/utils'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import useDeleteAction from '../../../hooks/delete'

const Main = () => {
    const [showAddNewRoleModel, setShowAddNewRoleModel] = useState(false)

    return (
        <div className='col-span-12 flex items-center justify-center'>
            <div className="w-[80%] lg:w-[80%]">
                <div className="flex items-center justify-between">
                    <div>
                        <PageHeading>Accounts</PageHeading>
                        <PageDescription>Manage all account here and the previlages.</PageDescription>
                    </div>
                </div>
                <div className="flex items-center justify-between my-3">
                    <div></div>
                    <div className='flex'>
                        <AddButton onClick={() => setShowAddNewRoleModel(true)}>Add Roles</AddButton>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-3 xl:gap-5">
                    <Roles slug={"Warehouse"} />
                    <Roles slug={"Production"} />
                    <Roles slug={"Packaging"} />
                </div>
            </div>
            {
                showAddNewRoleModel &&
                <AddNewRoleModel hideModel={() => setShowAddNewRoleModel(false)}/>
            }
        </div>
    )
}

const Roles = ({ slug }) => {
    const { data = [] } = useQuery({
        queryKey: ['account-roles', slug],
        queryFn: () => axios.get(route('account.get.roles', { slug })).then(res => res.data ),
        enabled: !!slug,
    });

    return (
        <div className='flex flex-col gap-y-5'>
            {data.map(role => (
                <RoleCard 
                    key={role.id}
                    name={role.slug} 
                    module={role.name} 
                    role={role.name} 
                    lastInteraction={new Date(role.created_at).toLocaleDateString()}
                />
            ))}
            
        </div>
    );
}

const RoleCard = ({name, module, role, accounts, lastInteraction}) => {
    const [showAccounts, setShowAccounts] = useState(false)
    const [showEditPrivileges, setShowEditPrivileges] = useState(false)

    return <div className='border-3 border-gray-200 rounded-2xl text-sm'>
        <div className='p-4 flex gap-3 border-b border-gray-300'>
            <div className='bg-green-400 size-10 text-white rounded-xl text-3xl flex items-center justify-center uppercase'>{name[0]}</div>
            <div>
                <p className='font-medium'>{name}</p>
                <p className='text-gray-700'>{module}</p>
            </div>
        </div>
        <div className='p-4'>
            <table className='w-full'>
                <tbody>
                    <tr>
                        <td>
                            <p className="text-xs text-gray-500">{module}</p>
                            <p className="text-sm">{name}</p>
                        </td>
                        <td>
                            <p className="text-xs text-gray-500">Role Created</p>
                            <p className="text-sm">{lastInteraction.replaceAll('/', '-')}</p>
                        </td>
                    </tr>
                    <tr>
                        <td className='py-3'>
                            <div className="flex">
                                <div className='size-10 border border-gray-300 rounded-full'></div>
                                <div className='size-10 border border-gray-300 rounded-full -ml-6'></div>
                                <div className='size-10 border border-gray-300 rounded-full -ml-6'></div>
                                <div 
                                    onClick={() => setShowAccounts(true)}
                                    className='size-10 border border-gray-300 rounded-full -ml-6 flex items-center justify-center cursor-pointer hover:bg-gray-50 bg-white hover:text-gray-700 transition-all duration-300'>
                                    <HugeiconsIcon size={28} icon={MoreHorizontalCircle01Icon}/>
                                </div>
                            </div>
                        </td>
                        <td className='py-3'>
                            <div>
                                <span onClick={() => setShowEditPrivileges(true)} className='bg-sky-200 text-sky-500 px-4 pt-0.5 pb-1 rounded-full text-xs border border-sky-500 cursor-pointer'>Edit Previlages</span>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        {
            showAccounts &&
            <RoleAccounts hideModel={() => setShowAccounts(false)} role={name} module={module}/>
        }
        {
            showEditPrivileges &&
            <EditPrivileges hideModel={() => setShowEditPrivileges(false)} role={name} module={module}/>
        }
    </div>
}

const RoleAccounts = ({hideModel = () => {}, role = "", module = "Warehouse"}) => {

    const [showAddAccountModel, setShowAddAccountModel] = useState(false)

    const [accountToDelete, setAccountToDelete] = useState(null)

    const {mutate : deleteAccount, isLoading} = useDeleteAction('account.profile.delete', 'accounts-roles-account')

    return <Model title={`All Accounts - ${role}`} hideModel={hideModel} modelClassName={'w-180'}>
        <div className="py-3">
            <div className="py-2 flex items-center justify-between">
                <div></div>
                <AddButton onClick={() => setShowAddAccountModel(true)}>Add Account</AddButton>
            </div>
            <Table
                url={route('account.get.users', {slug : role})}
                params={[{module : module}]}
                name='accounts-roles-account'
                columns={[
                    {label : "Name"},
                    {label : "Email"},
                    {label : "Status"},
                    {label : "Module"},
                    {label : "Added At"},
                    {label : "Action"},
                ]}
                renderer={(row) => <>
                    <td>{row.name}</td>
                    <td>{row.email}</td>
                    <td>{row.is_active}</td>
                    <td>{row.module?.name}</td>
                    <td>{new Date(row.created_at).toLocaleDateString()}</td>
                    <td>
                        <ActionButtons>
                            <DeleteActionButton onClick={() => setAccountToDelete(row.id)}/>
                        </ActionButtons>
                    </td>
                </>}
            />
        </div>

        {
            showAddAccountModel &&
            <AddNewAccount hideModel={() => setShowAddAccountModel(false)} role={role} module={module}/>
        }

        {
            accountToDelete &&
            <DeleteConfirmationModel
                hideModel={() => setAccountToDelete(null)}
                onConfirm={() => {
                    deleteAccount(accountToDelete)
                    setAccountToDelete(null)
                }}
                message='You want to delete this account ? All data related to this account will be lost.'
                processing={isLoading}
            />
        }
    </Model>
}

const AddNewAccount = ({hideModel = () => {}, role = '', module}) => {

    const {data, setData, processing, post} = useForm({
        name : "",
        email : "",
        password : "",
        confirmPassword : "",
        profilePic : "",
        warehouse : "",
        role : role,
        module : module,
        allAccess : true,
    })
    const queryClient = useQueryClient()
    const handleSubmit = () => {
        if(processing)
            return

        post(route("account.profile.store"), {
            onSuccess : () => {
                toast.success("New account created successfully")
                queryClient.invalidateQueries({queryKey : ['accounts-roles-account']})
                hideModel()
            },
            onError : err => showErrors(err)
        })
    }

    return <Model title={`Add New Account - ${role}`} hideModel={hideModel} modelClassName={'w-120'}>
        <div className="py-4">
            <div className='mb-3 flex gap-2'>
                <Checkbox checked={data.allAccess} onChange={val => {
                    setData("allAccess", val)
                    setData("warehouse", "")
                }}/>
                <p className='text-sm'>Module Access</p>
            </div>
            {
                !data.allAccess &&
                <DependentSelectBox
                    module={'warehouse'}
                    params={{folder : "Warehouse"}}
                    idColumn={'id'}
                    valueColumn={'name'}
                    id={'warehouse'}
                    name={'warehouse'}
                    label={'Select Module'}
                    onChange={e => setData("warehouse", e.target.value)}
                />
            }
            
            <FormBuilder
                builder={[
                    { tag : "input", id : "name", name : "name", label : "Name", className : "my-3", value : data.name, onChange : e => setData("name", e.target.value) },
                    { tag : "input", id : "email", name : "email", label : "Email", className : "my-3", value : data.email, onChange : e => setData("email", e.target.value) },
                    { tag : "input", id : "password", type : "password", name : "password", label : "Password", className : "my-3", value : data.password, onChange : e => setData("password", e.target.value) },
                    { tag : "input", id : "confirmPassword", type : "password", name : "confirmPassword", label : "Confirm Password", className : "my-3", value : data.confirmPassword, onChange : e => setData("confirmPassword", e.target.value) },
                    { tag : "input", id : "profilePic", type : "file", name : "profilePic", label : "Avatar", className : "my-3", onChange : e => setData("profilePic", e.target.files[0]) },
                ]}
            />
        </div>
        <ModelFooter
            confirmChildren={processing ? <LoadingButtonText>Processing</LoadingButtonText> : "Confirm"}
            onCancel={hideModel}
            onConfirm={handleSubmit}
        />
    </Model>
}

const ALL_ACTIONS = ["view", "add", "update", "delete", "label"]

const WAREHOUSE_PERMISSION_CONFIG = [
    { name: "Warehouse",            slug: "warehouse",                  supported: ["view", "add", "update", "delete", "label"] },
    { name: "Dependencies",         slug: "warehouse.dependencies",     supported: ["view", "add", "update", "delete"] },
    { name: "Custom Fields",        slug: "warehouse.fields",           supported: ["view", "add", "update", "delete"] },
    { name: "Raw Materials",        slug: "warehouse.material",         supported: ["view", "add", "update", "delete"] },
    { name: "Material Requests",    slug: "warehouse.material.request", supported: ["view", "update"] },
    { name: "Vender",               slug: "warehouse.venders",          supported: ["view", "add", "update", "delete"] },
    { name: "RM Stock",             slug: "warehouse.stock",            supported: ["view", "add", "update", "delete"] },
    { name: "RM Arriving",          slug: "warehouse.stock.arriving",   supported: ["view", "update"] },
    { name: "Batches",              slug: "warehouse.batches",          supported: ["view", "add", "update", "delete", "label"] },
    { name: "RM Test",              slug: "warehouse.test",             supported: ["view", "update"] },
]

const PRODUCTION_PERMISSION_CONFIG = [
    { name: "Tools",                slug: "production.tools",           supported: ["view", "add", "update", "delete"] },
    { name: "Recipe",               slug: "production.recipe",          supported: ["view", "add", "update", "delete"] },
    { name: "Verification",         slug: "production.verification",    supported: ["view", "update"] },
    { name: "Order",                slug: "production.order",           supported: ["view", "add", "update", "delete"] },
    { name: "Production Assigned",  slug: "production.assigned",        supported: ["view", "update"] },
    { name: "Production",           slug: "production.lot",             supported: ["view", "update",] },
    { name: "Batch",                slug: "production.batch",           supported: ["view", "add", "update", "delete"] },
    { name: "Test",                 slug: "production.test",            supported: ["view", "update", "delete"] },
]

const PACKAGING_PERMISSION_CONFIG = [
    { name: "Shipment Order",       slug: "packaging.order",            supported: ["view", "add", "update", "delete", "label"] },
    { name: "Packaging",            slug: "packaging.pack",             supported: ["view", "add", "update", "delete"] },
    { name: "Allocation",           slug: "packaging.allocation",       supported: ["view", "update", "delete"] }
]

const EditPrivileges = ({hideModel = () => {}, role = '', module = ''}) => {

    const {data, setData, post, processing} = useForm({
        privileges : [],
        role : role,
        module : module
    })
    const queryClient = useQueryClient()
    const {data : privileges  = [], isLoading, isSuccess} = useQuery({
        queryKey : ['accounts-privileges', role],
        queryFn : () => axios.get(route('account.get.privileges', role)).then(res => res.data),
        enabled : !!role,
    })

    useEffect(() => {
        if(!isLoading){
            setData("privileges", privileges)
        }
    }, [isSuccess, role])

    const handleSubmit = () => {
        post(route("account.role.prrmissions.edit"), {
            onSuccess : () => {
                toast.success("Permissions updated")
                queryClient.invalidateQueries({ queryKey: ['accounts-privileges', role] })
                hideModel()
            },
            onError : err => showErrors(err)
        })
    }

    const togglePrivileges = (privilege) => {
        setData("privileges", data.privileges.includes(privilege)
            ? data.privileges.filter(p => p !== privilege)
            : [...data.privileges, privilege]
        )
    }

    return <Model title={`Edit Privileges - ${role}`} hideModel={hideModel} modelClassName={'w-150'}>
        <PermissionTable data={data} togglePrivileges={togglePrivileges}
            permissionConfig={module === "Warehouse" ? WAREHOUSE_PERMISSION_CONFIG : module === "Production" ? PRODUCTION_PERMISSION_CONFIG : PACKAGING_PERMISSION_CONFIG}
        />

        <ModelFooter
            confirmChildren={processing ? <LoadingButtonText>Processing</LoadingButtonText> : "Confirm"}
            onCancel={hideModel}
            onConfirm={handleSubmit}
        />
    </Model>
}

const PermissionTable = ({ data, togglePrivileges = () => {}, permissionConfig = [] }) => {

    return (
        <table className='w-full previleges-table my-3'>
            <thead>
                <tr>
                    <th className='text-center'>Module</th>
                    {ALL_ACTIONS.map(action => <th key={action}>{action}</th>)}
                </tr>
            </thead>
            <tbody>
                {permissionConfig.map(entity => (
                    <tr>
                        <td>{entity.name}</td>
                        {
                            ALL_ACTIONS.map(action => (
                                <td key={entity + '-' + action}>
                                {
                                    entity.supported.includes(action) && 
                                    <Checkbox checked={data.privileges.includes(`${entity.slug}.${action}`)} onChange={ _ => togglePrivileges(`${entity.slug}.${action}`)} />
                                }
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

const AddNewRoleModel = ({hideModel = () => {}}) => {

    const {data, setData, post, processing} = useForm({
        role : "",
        module : "Warehouse"
    })
    const queryClient = useQueryClient()
    const handleSubmit = () => {
        if(processing)
            return
        post(route('account.role.store'), {
            onSuccess : () => {
                toast.success("New role added successfully")
                queryClient.invalidateQueries({queryKey : ['account-roles']})
                hideModel()
            },
            onError : err => {
                showErrors(err)
            }
        })
    }

    return <Model title='Add New Role' hideModel={hideModel}>
        <FormBuilder
            builder={[
                { tag : "input", id : "role", name : "role", label : "Role", className : "my-3", value :  data.role, onChange : e => setData("role", e.target.value)},
                { tag : "select", id : "slug", name : "slug", label : "Module", options: ["Warehouse", "Production", "Packaging"], className : "my-3", value :  data.module, onChange : e => setData("module", e.target.value) },
            ]}
        />
        <ModelFooter
            confirmChildren={ processing ? <LoadingButtonText>Processing</LoadingButtonText> : "Confirm" }
            onCancel={hideModel}
            onConfirm={handleSubmit}
        />
    </Model>
}

export default Main