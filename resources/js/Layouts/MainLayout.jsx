import React from "react"
import Sidebar from "./Sidebar"
import Topbar from "./Toppane"
import { Toaster } from "react-hot-toast"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

const queryClient = new QueryClient()

export default function MainLayout ({children}) {
    return <QueryClientProvider client={queryClient}>
        <div className="flex w-full min-h-screen">
            <Sidebar />
            <main className="grow bg-[#f7f7f7] max-h-screen overflow-hidden overflow-y-scroll overflow-scrollar">
                <Topbar />
                <div className="w-full px-5 py-5">
                    <div className="grid grid-cols-12">
                        {children}
                    </div>
                </div>
            </main>
            <Toaster />
        </div>
    </QueryClientProvider>
}

