import logo from '../assets/hero.png';
import user from '../assets/user.png';
import downarrow from '../assets/down-arrow.png';
import search from '../assets/search.png';

import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Upload, SquareX } from 'lucide-react';
import { BACKEND_URL } from '../config';
import ShareToggle from './sharetoggle';

interface DropdownProps {
    username: string;
    setUsername: React.Dispatch<React.SetStateAction<string>>;
    setFirstname: React.Dispatch<React.SetStateAction<string>>;
    setLastname: React.Dispatch<React.SetStateAction<string>>;
    setShowProfile: React.Dispatch<React.SetStateAction<boolean>>;
    setLogoutMessage: React.Dispatch<React.SetStateAction<boolean>>;
}

function Dropdown(props: DropdownProps) {
    const [open, setOpen] = useState(false);

    async function fetchUsername() {
        try {
            const response = await fetch(`${BACKEND_URL}/api/v1/profile`, {
                headers: {
                    "Content-Type": "application/json",
                    token: localStorage.getItem("token") || ""
                }
            });

            if (!response.ok) return;

            const data = await response.json();

            props.setFirstname(data.firstname);
            props.setLastname(data.lastname);
            props.setUsername(data.username);

        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        fetchUsername();
    }, []);

    return (
        <section className="relative flex items-center">

            <div
                className="cursor-pointer ml-1 hidden sm:flex items-center text-sm text-slate-500"
                onClick={() => setOpen(!open)}
            >
                {props.username}
            </div>

            <img
                src={downarrow}
                onClick={() => setOpen(!open)}
                className={`h-6 w-6 cursor-pointer transition-transform ${
                    open ? "rotate-180" : ""
                }`}
            />

            {open && (
                <ul className="absolute top-full right-0 mt-2 w-40 rounded-lg border bg-white shadow-lg z-50">

                    <li
                        onClick={() => {
                            props.setShowProfile(true);
                            setOpen(false);
                        }}
                        className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
                        Profile
                    </li>

                    <li
                        onClick={() => {
                            props.setLogoutMessage(true);
                            setOpen(false);
                        }}
                        className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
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

export default function Navbar({
    contents,
    setContents,
    refreshContent
}: NavbarProps) {

    const [open, setOpen] = useState(false);
    const [logoutMessage, setLogoutMessage] = useState(false);
    const [showProfile, setShowProfile] = useState(false);

    const [username, setUsername] = useState("");
    const [firstname, setFirstname] = useState("");
    const [lastname, setLastname] = useState("");

    const [tagsArray, setTagsArray] = useState<string[]>([]);

    const titleRef = useRef<HTMLInputElement>(null);
    const linkRef = useRef<HTMLInputElement>(null);
    const typeRef = useRef<HTMLSelectElement>(null);
    const tagRef = useRef<HTMLInputElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    // Logout
    function logout() {
        localStorage.removeItem("token");
        window.location.href = "/";
    }

    // Search Content
    async function searchContent() {
        const searchText = searchRef.current?.value;

        try {
            const response = await fetch(
                `${BACKEND_URL}/api/v1/content?search=${encodeURIComponent(searchText || "")}`,
                {
                    headers: {
                        token: localStorage.getItem("token") || ""
                    }
                }
            );

            if (!response.ok) return;

            const data = await response.json();
            setContents(data.content);

        } catch (error) {
            console.error(error);
        }
    }

    // Fetch Tags
    async function fetchTags() {
        try {
            const response = await fetch(`${BACKEND_URL}/api/v1/content`, {
                headers: {
                    token: localStorage.getItem("token") || ""
                }
            });

            if (!response.ok) return;

            const data = await response.json();

            const allTags: string[] = data.content.flatMap(
                (content: any) => content.tags as string[]
            );

            const uniqueTags = [...new Set<string>(allTags)];

            setTagsArray(uniqueTags);

        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        fetchTags();
    }, []);

    // Add Content
    async function addContent() {
        const title = titleRef.current?.value;
        const link = linkRef.current?.value;
        const type = typeRef.current?.value;

        const tag = tagRef.current?.value || "";

        const tagArray = tag
            .split(",")
            .map(tag => tag.trim())
            .filter(tag => tag !== "");

        try {
            const response = await fetch(`${BACKEND_URL}/api/v1/content`, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    token: localStorage.getItem("token") || ""
                },

                body: JSON.stringify({
                    type: type,
                    link: link,
                    tags: tagArray,
                    title: title
                })
            });

            const data = await response.json();

            if (response.ok) {
                console.log(data);

                await refreshContent();
                await fetchTags();

                setOpen(false);

                if (titleRef.current) titleRef.current.value = "";
                if (linkRef.current) linkRef.current.value = "";
                if (tagRef.current) tagRef.current.value = "";

            } else {
                console.error(data);
            }

        } catch (error) {
            console.error(error);
        }
    }

    return (
        <div className="fixed top-0 left-0 z-50 h-16 w-full flex items-center justify-between px-3 sm:px-4 shadow-sm bg-white">

            {/* LEFT SECTION - LOGO */}

            <Link
                to="/dashboard"
                id="navleft"
                className="flex items-center cursor-pointer shrink-0"
            >
                <div className="p-1 sm:p-2 mr-1 sm:mr-3">
                    <img src={logo} className="h-8 w-8" />
                </div>

                <div className='sr-only sm:not-sr-only'>
                    <div className="font-bold text-xs sm:text-base whitespace-nowrap">
                        My Second Brain
                    </div>

                    <div className="text-slate-700 text-[10px] sm:text-xs">
                        Store your brain
                    </div>
                </div>
            </Link>


            {/* RIGHT SECTION */}

            <div
                id="navright"
                className="flex items-center gap-2 sm:gap-3 min-w-0"
            >

                {/* SEARCH */}

                <div className="bg-[#e9ecef] text-slate-300 flex items-center rounded-full px-2 sm:px-3 py-2 w-24 sm:w-44 md:w-56 lg:w-64">

                    <img
                        onClick={searchContent}
                        src={search}
                        className="cursor-pointer h-4 w-4 mr-2 shrink-0"
                    />

                    <input
                        ref={searchRef}
                        placeholder="Search"
                        onKeyDown={(e) => {
                            if (e.key === "Enter") searchContent();
                        }}
                        className="bg-[#e9ecef] text-slate-900 focus:outline-none w-full min-w-0 text-xs sm:text-sm"
                    />

                </div>


                {/* ADD CONTENT BUTTON */}

                <div
                    onClick={() => setOpen(true)}
                    className="cursor-pointer shadow-md rounded-xl px-3 sm:px-4 py-2 flex items-center justify-center bg-[#171916] hover:opacity-90 text-[#F5F6EF] whitespace-nowrap"
                >
                    <Plus className="h-5 w-5 sm:mr-2" />

                    <span className="hidden sm:inline">
                        Add Content
                    </span>
                </div>


                {/* PROFILE */}

                <div
                    id="profile"
                    className="flex items-center gap-1 sm:gap-2 ml-1 sm:ml-3"
                >
                    <img
                        src={user}
                        className="h-7 w-7 sm:h-8 sm:w-8 rounded-full border-2 border-[#ffc300]"
                    />

                    <Dropdown
                        username={username}
                        setUsername={setUsername}
                        setFirstname={setFirstname}
                        setLastname={setLastname}
                        setShowProfile={setShowProfile}
                        setLogoutMessage={setLogoutMessage}
                    />

                </div>

            </div>


            {/* ADD CONTENT MODAL */}

            {open && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">

                    <div
                        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                        onClick={() => setOpen(false)}
                    />

                    <div className="relative z-10 bg-white w-full max-w-lg max-h-[calc(100vh-2rem)] overflow-y-auto p-5 sm:p-6 rounded-xl shadow-xl">

                        <div className="flex justify-between items-start mb-7">

                            <div>
                                <div className="text-[#757A70] text-[12px]">
                                    BUILD YOUR KNOWLEDGE
                                </div>

                                <div className="text-xl sm:text-[25px] font-bold">
                                    Add to your brain
                                </div>
                            </div>

                            <SquareX
                                className="h-7 w-7 sm:h-8 sm:w-8 text-slate-600 cursor-pointer shrink-0"
                                onClick={() => setOpen(false)}
                            />

                        </div>


                        <div className="flex flex-col">

                            {/* CONTENT TYPE */}

                            <div className="mb-6">
                                <div className="text-slate-700 text-[12px] mb-1">
                                    Content Type
                                </div>

                                <select
                                    ref={typeRef}
                                    name="type"
                                    id="type"
                                    className="w-full border rounded-md p-2"
                                >
                                    <option value="Link">Link</option>
                                    <option value="Youtube">YouTube</option>
                                    <option value="Twitter">Twitter</option>
                                    <option value="Document">Document</option>
                                </select>
                            </div>


                            {/* URL */}

                            <div className="mb-6">
                                <div className="text-slate-700 text-[12px] mb-1">
                                    URL
                                </div>

                                <input
                                    ref={linkRef}
                                    id="url"
                                    className="w-full border rounded-md p-2"
                                    placeholder="https://example.com/article"
                                />
                            </div>


                            {/* TITLE */}

                            <div className="mb-6">
                                <div className="text-slate-700 text-[12px] mb-1">
                                    Title
                                </div>

                                <input
                                    ref={titleRef}
                                    id="title"
                                    className="w-full border rounded-md p-2"
                                    placeholder="Something worth remembering"
                                />
                            </div>


                            {/* TAGS */}

                            <div className="mb-6">
                                <div className="flex">
                                    <div className="text-slate-700 text-[12px]">
                                        Tags
                                    </div>

                                    <div className="text-[#757A70] text-[8px] mt-1 ml-1">
                                        Comma separated
                                    </div>
                                </div>

                                <input
                                    ref={tagRef}
                                    id="tags"
                                    className="w-full border rounded-md p-2"
                                    placeholder="Design,Research,Ideas"
                                />
                            </div>


                            {/* SUBMIT */}

                            <div
                                onClick={addContent}
                                className="cursor-pointer shadow-md rounded-md px-4 py-2 flex justify-center items-center bg-[#171916] hover:opacity-90 text-[#F5F6EF]"
                            >
                                <Upload className="mr-2 h-5 w-5" />

                                <div>
                                    Add Content
                                </div>
                            </div>

                        </div>

                    </div>

                </div>
            )}


            {/* LOGOUT MODAL */}

            {logoutMessage && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">

                    <div
                        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                        onClick={() => setLogoutMessage(false)}
                    />

                    <div className="relative z-10 bg-[#F7F7F2] border-2 border-[#E2E3DC] p-5 sm:p-6 rounded-xl shadow-xl w-full max-w-md">

                        <div className="mb-7">
                            <div className="text-[#757A70] text-[12px]">
                                ARE YOU SURE?
                            </div>

                            <div className="text-xl sm:text-[25px] font-bold">
                                Do you want to log out?
                            </div>
                        </div>


                        <div className="flex justify-around gap-4">

                            <div
                                onClick={() => setLogoutMessage(false)}
                                className="cursor-pointer border p-2 bg-[#EBECE5] hover:bg-[#DFE1D8] rounded-md"
                            >
                                Cancel
                            </div>

                            <div
                                onClick={logout}
                                className="cursor-pointer border p-2 bg-[#DC2626] hover:bg-[#B91C1C] text-slate-200 rounded-md"
                            >
                                Log Out
                            </div>

                        </div>

                    </div>

                </div>
            )}


            {/* PROFILE MODAL */}

            {showProfile && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">

                    <div
                        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                        onClick={() => setShowProfile(false)}
                    />

                    <div className="relative z-10 bg-[#E2E3DC] w-full max-w-md max-h-[calc(100vh-2rem)] overflow-y-auto p-5 sm:p-6 rounded-xl shadow-xl">

                        <div className="flex justify-between items-start mb-7">

                            <div>
                                <div className="text-[#757A70] text-[12px]">
                                    Personal Settings
                                </div>

                                <div className="text-xl sm:text-[25px] font-bold">
                                    Your Profile
                                </div>
                            </div>

                            <SquareX
                                className="h-7 w-7 sm:h-8 sm:w-8 text-slate-600 cursor-pointer shrink-0"
                                onClick={() => setShowProfile(false)}
                            />

                        </div>


                        <div className="flex flex-col justify-around">

                            {/* FULL NAME */}

                            <div className="mb-6">
                                <div className="mb-2 text-slate-700 text-[12px]">
                                    Full Name
                                </div>

                                <div className="w-full border-slate-400 border rounded-md p-2 break-words">
                                    {firstname} {lastname}
                                </div>
                            </div>


                            {/* USERNAME */}

                            <div className="mb-6">
                                <div className="mb-2 text-slate-700 text-[12px]">
                                    Username
                                </div>

                                <div className="w-full border-slate-400 border rounded-md p-2 break-words">
                                    {username}
                                </div>
                            </div>


                            {/* SHARE TOGGLE */}

                            <ShareToggle />

                            <br />


                            {/* STATISTICS */}

                            <div className="grid gap-[2px] grid-cols-2 bg-gray-400 border-2 border-slate-400 rounded-lg">

                                <div className="flex p-3 flex-col bg-[#E2E3DC] justify-center items-center">
                                    <div className="font-bold">
                                        {contents.length}
                                    </div>

                                    <div className="text-[11px]">
                                        SAVED ITEMS
                                    </div>
                                </div>


                                <div className="flex flex-col p-3 bg-[#E2E3DC] justify-center items-center">
                                    <div className="font-bold">
                                        {tagsArray.length}
                                    </div>

                                    <div className="text-[11px]">
                                        TAGS
                                    </div>
                                </div>

                            </div>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}
