import { useState,useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/sidebar";
import Navbar from "./components/navbar";
import Footer from "./components/footer";

import Dashboard from "./pages/Dashboard";
import AllContent from "./pages/AllContent";
import Favourites from "./pages/Favourites";
import TagsPage from "./pages/TagsPage";
import SharedBrain from "./pages/Sharedbrain";

import SignIn from "./pages/signin";
import SignUp from "./pages/signup";

import { BACKEND_URL } from "./config";

export default function App() {
    const [open, setOpen] = useState(true);
    const [contents, setContents] = useState<any[]>([]);
    const [favcontents, setFavContents] = useState<any[]>([]);

    async function refreshContent() {
        const response = await fetch(`${BACKEND_URL}/api/v1/content`, {
            headers: {
                "Content-Type": "application/json",
                token: localStorage.getItem("token") || ""
            }
        });
    
        const data = await response.json();

        setContents(data.content);
        setFavContents(data.content.filter((item: any) => item.fav === true));
    }

    async function refreshFavoriteContent() {
        const favresponse = await fetch(`${BACKEND_URL}/api/v1/content/favorite`, {
            headers: {
                "Content-Type": "application/json",
                token: localStorage.getItem("token") || ""
            }
        });
    
        const favdata = await favresponse.json();

        console.log("Favorite API response:", favdata);
        setFavContents(favdata.content);
        console.log(favcontents);
    }

    useEffect(() => {
    console.log("Stored token:", localStorage.getItem("token"));

    refreshContent();
    refreshFavoriteContent();
}, []);

    function handleFavChange(id: string, fav: boolean) {
        // Update the main feed
        setContents((prev: any[]) =>
            prev.map((item: any) =>
                item._id === id ? { ...item, fav } : item
            )
        );

        // Update the favorites feed
        setFavContents((prev: any[]) => {
            if (!fav) {
                return prev.filter((item: any) => item._id !== id);
            }

            // Get the updated content from the main feed
            const content = contents.find((item: any) => item._id === id);

            if (!content) return prev;

            const updatedContent = { ...content, fav: true };

            // If already present, update it; otherwise add it
            const exists = prev.some((item: any) => item._id === id);

            if (exists) {
                return prev.map((item: any) =>
                    item._id === id ? updatedContent : item
                );
            }

            return [...prev, updatedContent];
        });
    }

    const [authToken, setAuthToken] = useState<string | null>(
    () => localStorage.getItem("token")
    );

    useEffect(() => {
        if (!authToken) return;

            refreshContent();
            refreshFavoriteContent();
        }, [authToken]);

    return (
        <BrowserRouter>
            <Routes>

                <Route path="/" element={<SignIn onSignIn={() => setAuthToken(localStorage.getItem("token"))}/>} />
                <Route path="/signup" element={ <SignUp /> } />
                <Route path="/dashboard" element={
                    <>
                        <Navbar contents={contents} setContents={setContents}   refreshContent={refreshContent}/>
                        <Sidebar open={open} setOpen={setOpen} />
                        <Dashboard open={open} refreshContent={refreshContent}  contents={contents}  setContents={setContents} handleFavChange={handleFavChange}/>
                        <Footer />
                    </>} />
                <Route path="/content" element={
                    <>
                        <Navbar contents={contents} setContents={setContents}   refreshContent={refreshContent} />
                        <Sidebar open={open} setOpen={setOpen} />
                        <AllContent open={open} refreshContent={refreshContent}  contents={contents} setContents={setContents} handleFavChange={handleFavChange}/>
                        <Footer />
                    </>} />
                <Route path="/favourites" element={
                    <>
                        <Navbar contents={contents} setContents={setContents}   refreshContent={refreshContent} />
                        <Sidebar open={open} setOpen={setOpen} />
                        <Favourites refreshContent={refreshContent} open={open} contents={contents}  favcontents={favcontents} handleFavChange={handleFavChange}/>
                        <Footer />
                    </>} />
                <Route path="/tags" element={
                    <>
                        <Navbar contents={contents} setContents={setContents}    refreshContent={refreshContent} />
                        <Sidebar open={open} setOpen={setOpen}  />
                        <TagsPage refreshContent={refreshContent} open={open} contents={contents} setContents={setContents}/>
                        <Footer />
                    </>} />
                <Route path="/shared" element={
                    <>
                        <Navbar contents={contents} setContents={setContents}  refreshContent={refreshContent} />
                        <Sidebar open={open} setOpen={setOpen} />
                        <SharedBrain open={open}  contents={contents} setContents={setContents}/>
                        <Footer />
                    </>} />
            </Routes> 
        </BrowserRouter>
    );
}