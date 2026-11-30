import logo from '../assets/hero.png';
import user from '../assets/user.png';
import downarrow from '../assets/down-arrow.png';
import search from '../assets/search.png';
import { useState,useRef,useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Upload, SquareX } from 'lucide-react';
import { BACKEND_URL } from '../config';
import ShareToggle from './sharetoggle';

function Dropdown(props: any){
    const [open,setOpen] = useState(false);

    async function fetchUsername(){
        const response = await fetch(`${BACKEND_URL}/api/v1/profile`,{
            headers:{
                "Content-Type":"application/json",
                token :localStorage.getItem("token") || ""
            }
        });

        const data = await response.json();

        props.setFirstname(data.firstname);
        props.setLastname(data.lastname);
        props.setUsername(data.username);
    }

    fetchUsername();

    return (
        <section className='relative flex'>
            <div className='cursor-pointer ml-2 flex items-center text-[14px] text-slate-500' onClick={()=>{setOpen(!open)}}>{props.username}</div>
            {!open && (<img src={downarrow} onClick={()=>{setOpen(!open)}} className='h-6 w-6'/>)}
            {open && (<img src={downarrow} onClick={()=>{setOpen(!open)}} className='rotate-180 h-6 w-6'/>)}
            {open&& (
                <ul className="absolute top-full right-0 -translate-x-2 mt-2 w-40 rounded-lg border bg-white shadow-lg">
                    <li onClick={()=> props.setShowProfile(true)}  className="cursor-pointer px-4 py-2 hover:bg-gray-100">
                        Profile
                    </li>
                    <li onClick={()=> props.setLogoutMessage(true)}   
                        className="cursor-pointer px-4 py-2 hover:bg-gray-100">
                        Logout
                    </li>
                </ul>
            )}
        </section>
    );
}

interface NavbarProps {
    contents: any[];
    setContents: React.Dispatch<React.SetStateAction<any[]>>;
    refreshContent: () => Promise<void>;
}

export default function Navbar({contents, setContents, refreshContent }: NavbarProps){
    const [open,setOpen] = useState(false);
    const [logoutMessage, setLogoutMessage] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [username,setUsername] = useState("");
    const [firstname,setFirstname] = useState("");
    const [lastname,setLastname] = useState("");
    const [tagsArray,setTagsArray] = useState<string[]>([]);

    function logout(){
        localStorage.removeItem("token");
        window.location.href = "/";
    }

    const titleRef = useRef<HTMLInputElement>(null);
    const linkRef = useRef<HTMLInputElement>(null);
    const typeRef = useRef<HTMLSelectElement>(null);
    const tagRef = useRef<HTMLInputElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    async function searchContent(){
        const searchText = searchRef.current?.value;

        console.log(searchText)

        const response = await fetch(`${BACKEND_URL}/api/v1/content?search=${searchText || ""}`,{
            headers:{
                token: localStorage.getItem("token") || ""
            }
        });

        const data = await response.json();

        setContents(data.content);

    }

    async function fetchTags() {
        const response = await fetch(`${BACKEND_URL}/api/v1/content`, {
            headers: {
                token: localStorage.getItem("token") || ""
            }
        });
    
        const data = await response.json();
    
        const allTags: string[] = data.content.flatMap(
            (content: any) => content.tags as string[]
        );

        let uniqueTags: string[]|null = [...new Set<string>(allTags)];
    
        setTagsArray(uniqueTags);
    }
    
        useEffect(() => {
            fetchTags();
        }, []);

    async function addContent(){
        const title = titleRef.current?.value;
        const link = linkRef.current?.value;
        const type = typeRef.current?.value;
        const tag = tagRef.current?.value || "";
        const tagArray = tag.split(",").map(tag => tag.trim()).filter(tag => tag !== "");;

        const response = await fetch(`${BACKEND_URL}/api/v1/content`,{
            method:"POST",
            headers:{
                "Content-Type": "application/json",
                token: localStorage.getItem("token") || ""
            },
            body:JSON.stringify({
                type:type,
                link: link,
                tags:tagArray,
                title:title
            })
        });

         const data = await response.json();

        if (response.ok) {
            console.log(data);
            await refreshContent();
            setOpen(false);
        } else {
            console.error(data);
        }
    }

    return <div className="fixed top-0 left-0 z-50 h-16 w-full flex items-center justify-between p-2 pr-4 pl-4 shadow-sm bg-white">
        <Link to="/dashboard" id="navleft" className='flex cursor-pointer '>
            <div className='p-2 mr-4'>
                <img src={logo} className='h-8 w-8'/>
            </div>
            <div>
                <div className='font-bold'>My Second Brain</div>
                <div className='text-slate-700 text-xs'>Store your brain</div>
            </div>
        </Link>
        <div id="navright" className='flex items-center'>
            <div className='bg-[#e9ecef] text-slate-300 flex items-center  rounded-full p-2 pr-10 pl-8 '>
                <img onClick={searchContent} src={search} className='cursor-pointer h-4 w-4 mr-7'/>
                <input ref={searchRef} placeholder='Search content' className='bg-[#e9ecef] text-slate-900 focus:border-none focus:outline-none'/>
            </div>
                
                <div onClick={()=>{setOpen(true)}} className='cursor-pointer shadow-md rounded-xl pl-4 pr-5 pt-2 pb-2 ml-8 flex items-center bg-[#171916] hover:opacity-[90%] hover:shadow-md text-[#F5F6EF]'><Plus className=' mr-2 h-5 w-5' />Add Content  
            </div>
            <div id="profile" className='flex items-center m-2 ml-20'>
                <img src={user} className='h-8 w-8 flex items-center rounded-full border-2 border-[#ffc300]'/>
                <Dropdown contents={contents} lastname={firstname} setLastname={setLastname} firstname={firstname} setFirstname={setFirstname} username={username} setUsername={setUsername} setShowProfile={setShowProfile} showProfile={showProfile} logoutMessage={logoutMessage} setLogoutMessage={setLogoutMessage}/>
            </div>
        </div>
        {open && (
            <div className=" fixed inset-0 z-50 flex flex-col items-center justify-center">
                <div
                    className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                    onClick={() => setOpen(false)}
                />

                <div className="relative z-10 bg-white p-6 rounded-xl shadow-xl">
                    <div className='flex justify-between mb-7'>
                        <div>
                            <div className='text-[#757A70] text-[12px]'>BUILD YOUR KNOWLEDGE</div>
                            <div className='text-[25px] font-bold'>Add to your brain </div>
                        </div>
                        <SquareX className='ml-[200px] h-10 w-10 text-slate-600' onClick={() => setOpen(false)} />
                    </div>
                    
                    <div className='flex flex-col justify-around'>
                        <div className='mb-7'>
                            <div className='text-slate-700 text-[12px]'>Content Type</div>
                            <select ref={typeRef} name="type" id="type" className="w-full border-[1px] rounded-md p-2">
                                <option value="Link">Link</option>
                                <option value="Youtube">YouTube</option>
                                <option value="Twitter">Twitter</option>
                                <option value="Document">Document</option>
                            </select>
                        </div>

                        <div className='mb-7'>
                            <div className='text-slate-700 text-[12px]'>URL</div>
                            <input ref={linkRef} id="url"className="w-full border-[1px] rounded-md p-2" placeholder='https://example.com/article'></input>
                        </div>

                        <div className='mb-7'>
                            <div className='text-slate-700 text-[12px]'>Title</div>
                            <input ref={titleRef} id="title" className="w-full border-[1px] rounded-md p-2" placeholder='Something worth remembering'></input>
                        </div>

                        <div className='mb-7'>
                            <div className='flex'>
                                <div className='text-slate-700 text-[12px]'>Tags</div>
                                <div className='text-[#757A70] text-[8px] mt-1 ml-1'>Comma separated</div>
                            </div>
                            <input ref={tagRef} id="tags" className="w-full border-[1px] rounded-md p-2" placeholder='Design,Research,Ideas'></input>
                        </div> 
                        <div onClick={addContent} className='cursor-pointer shadow-md rounded-md pl-4 pr-5 pt-2 pb-2 flex justify-center items-center bg-[#171916] hover:opacity-[90%] hover:shadow-md text-[#F5F6EF]'>  
                            <Upload className=' mr-2 h-5 w-5' />
                            <div>Add Content </div> 
                        </div>
                    </div>
                    
                </div>
            </div>
        )}

        {logoutMessage && (
            <div className=" fixed inset-0 z-50 flex flex-col items-center justify-center">
                <div
                    className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                    onClick={() => setOpen(false)}
                />

                <div className="relative z-10 bg-[#F7F7F2] border-2 border-[#E2E3DC] p-6 rounded-xl shadow-xl">
                    <div className='flex justify-between mb-7'>
                        <div>
                            <div className='text-[#757A70] text-[12px]'>ARE YOU SURE?</div>
                            <div className='text-[25px] font-bold'>Do you want to log out? </div>
                        </div>
                    </div>
                    
                    <div className='flex justify-around '>
                        <div onClick={()=>{
                            setLogoutMessage(false);
                        }} className='cursor-pointer border p-2 bg-[#EBECE5] hover:bg-[#DFE1D8] rounded-md'>Cancel</div> 
                        <div onClick={logout} className='cursor-pointer border p-2 bg-[#DC2626] hover:bg-[#B91C1C] text-slate-200 rounded-md'>Log Out</div> 
                    
                    </div>
            </div>

        </div>
        )}

        {showProfile && (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center">
                <div
                    className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                    onClick={() => setOpen(false)}
                />

                <div className="relative z-10  bg-[#E2E3DC] w-[28vw]  p-6 rounded-xl shadow-xl">
                    <div className='flex justify-between mb-7'>
                        <div>
                            <div className='text-[#757A70] text-[12px]'>Personal Settings</div>
                            <div className='text-[25px] font-bold'>Your Profile </div>
                        </div>
                        <SquareX className='ml-[200px] h-10 w-10 text-slate-600' onClick={() => setShowProfile(false)} />
                    </div>
                    
                    <div className='flex flex-col justify-around'>
                        <div className='mb-7'>
                            <div className='mb-2 text-slate-700 text-[12px]'>Full Name</div>
                            <div id="full name"className="w-full border-slate-400 border-[1px] rounded-md p-2" >{firstname} {lastname}</div>
                        </div>

                        <div className='mb-7'>
                            <div className='mb-2 text-slate-700 text-[12px]'>Username</div>
                            <div id="full name"className="w-full border-slate-400 border-[1px] rounded-md p-2" >{username}</div>
                        </div>

                        <ShareToggle />
                        <br/>

                        <div className='grid gap-[2px] grid-cols-2  bg-gray-400 border-2 border-slate-400 rounded-lg'>
                            <div className='flex p-3 flex-col  bg-[#E2E3DC] justify-center items-center'>
                                <div className='font-bold'>{contents.length}</div>
                                <div className='text-[11px]'>SAVED ITEMS</div>
                            </div>
                            <div className='flex flex-col  bg-[#E2E3DC] justify-center items-center'>
                                <div className='font-bold'>{tagsArray?.length}</div>
                                <div className='text-[11px]'>TAGS</div>
                            </div>
                        </div>
                    </div>
                    
                </div>
            </div>
        )}
        

    </div>
}