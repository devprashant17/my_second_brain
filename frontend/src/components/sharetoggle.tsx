import { useState,useEffect } from "react";
import { Copy } from "lucide-react";
import { BACKEND_URL } from "../config";

function ShareToggle() {
    const [share, setShare] = useState(false);
    const [link, setLink] = useState("");

    async function getShare(){
        const response = await fetch(`${BACKEND_URL}/api/v1/brain/share`,{
            headers:{
                "Content-Type":"application/json",
                token :localStorage.getItem("token") || ""
            }
        });

        const data = await response.json();
        setShare(data.share);
        setLink(data.shareLink);
    }

    async function toggleShare(){
        const newShare = !share;
        setShare(newShare);

        const response = await fetch(`${BACKEND_URL}/api/v1/brain/share`,{
            method:"POST",
            headers:{
                "Content-Type":"application/json",
                token :localStorage.getItem("token") || ""
            },
            body:JSON.stringify({
                share:newShare
            })
        });

        if(share){
            const data = await response.json();
            setLink(data.link);
        }
        
        getShare();
    }

    useEffect(()=>{
        getShare();
    },[])

    return (
        <div>
            <div className='flex'>
                <div className='mr-4'>
                    Share
                </div>
                <div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={toggleShare}
                            className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                                share ? "bg-[#C6FF46]" : "bg-gray-600"
                            }`}
                        >
                            <span
                                className={`absolute top-1 w-4 h-4 rounded-full transition-all duration-300 ${
                                    share ? "left-7 bg-black" : "left-1 bg-white"
                                }`}
                            />
                        </button>
                    </div>
                </div>
            </div>
            <div className={`flex mt-2 ${share?"visible":"invisible"}`}>
                <div className="mr-2 ">Share Link:</div>
                <div className="font-bold">{link}</div>
                <Copy className="text-slate-500 hover:text-black active:text-slate-500 ml-2 h-5 w-5" onClick={()=>{
                    navigator.clipboard.writeText(link);
                }}/>
            </div>
        </div>


    );
}

export default ShareToggle;