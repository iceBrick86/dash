import React, { useEffect } from 'react'
import DashLogo from '../Components/Logo'
import { Input } from '../Components/Form'
import toast, { Toaster } from 'react-hot-toast'
import { useForm, usePage } from '@inertiajs/react'
import { route } from 'ziggy-js'

const Login = () => {

    const {post, data, setData, processing, wasSuccessful, errors} = useForm({
        email : "",
        password : ""
    })

    function handleSubmit(){
        if(processing)
            return

        post(route('login.attempt'), {
            onSuccess : () => {
                toast.success("success")
            },
            onError : errs => {
                let err = Object.keys(errs)
                err.map(e => {
                    toast.error(errs[e])
                })
            }
        })
    }

    return (
        <div className='min-h-screen min-w-full bg-gray-[#f7f7f7] flex items-center justify-center'>
            <div className='w-90 flex flex-col gap-2'>
                <div className='size-12 bg-[#1a2526] flex items-center justify-center rounded'>
                    <DashLogo />
                </div>
                <h6 className='text-lg font-semibold'>Login in to dash</h6>
                <p className="text-xs text-gray-400">Manage you day to day task efficintly with quick reports and actions.</p>
                <div className="my-1">
                    <div>
                        <Input className={'my-3'} id={'email'} label={'Email'} value={data.email} onChange={(e) => setData("email", e.target.value)}/>
                        <Input id={'password'} type='password' label={'Password'} value={data.password} onChange={e => setData("password", e.target.value)} className={'my-3 mb-5'}/>
                        <button onClick={handleSubmit} className='btn-primary w-full flex justify-center py-2 rounded-xl'>{processing ? 'Processing...' : 'Log In'}</button>
                    </div>
                </div>
            </div>
        </div>
    )
}

Login.layout = (login) => {
    return <div>
        {login}
        <Toaster />
    </div>
}

export default Login