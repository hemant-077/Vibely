import React, { useEffect, useState } from 'react';
import { Container } from "@mui/material";
import "./MainContent.css";

import FriendCard from "./FriendCard/FriendCard";
import PostCard from "./PostCard/PostCard";
import Profile from "./Profile/Profile";
import SuggestionCard from "./SuggestionCard/SuggestionCard";
import MainFooter from "./MainFooter/MainFooter";

import useWindowDimensions from "../../utilities/useWindowDimension";
import {
    getFavoritePostsPaging,
    getFriendPostsPaging,
    getSamplePostsExcludingSelf
} from "../../api";

import { useDispatch, useSelector } from "react-redux";
import { BsChevronLeft } from "react-icons/bs";
import { updatePostCategory } from "../../redux/postCategorySlice";

const MainContent = ({ setDisplay, setSwitchAccount, setThreeDots }) => {

    const { width } = useWindowDimensions();
    const dispatch = useDispatch();

    const { category } = useSelector(state => state.category);
    const userInfo = useSelector(state => state.user);

    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(false);

    const CACHE_KEY = `posts_${category}`;

    const categoryMap = {
        0: 'Random',
        1: 'Following',
        2: 'Favorites'
    };

    /* ================= FETCH ================= */
    const getPosts = async (force = false) => {

        if (loading) return;

        const cache = JSON.parse(localStorage.getItem(CACHE_KEY));

        /* ✅ USE CACHE (10 MIN) */
        if (!force && cache && Date.now() - cache.time < 5 * 60 * 1000) {
            setPosts(cache.data);
            return;
        }

        setLoading(true);

        try {
            let res;

            if (category === 0) {
                res = await getSamplePostsExcludingSelf(10, userInfo.userId);
            } else if (category === 1) {
                res = await getFriendPostsPaging(userInfo.userId, 0, 10);
            } else {
                res = await getFavoritePostsPaging(userInfo.userId, 0, 10);
            }

            /* 🔥 ADD LOCATION = MEERUT */
            const data = (res.data || []).map(p => ({
                ...p,
                postLocation: "Meerut"
            }));

            /* ✅ REMOVE DUPLICATES */
            const unique = Array.from(
                new Map(data.map(p => [p.postId, p])).values()
            );

            setPosts(unique);

            /* ✅ SAVE CACHE */
            localStorage.setItem(CACHE_KEY, JSON.stringify({
                data: unique,
                time: Date.now()
            }));

        } catch (err) {
            console.log(err);
        }

        setLoading(false);
    };

    /* ================= LOAD ================= */
    useEffect(() => {
        getPosts();
    }, [category]);

    /* ================= AUTO REFRESH (10 MIN) ================= */
    useEffect(() => {

        const interval = setInterval(() => {
            console.log("Auto refreshing...");
            getPosts(true);
        }, 10 * 60 * 1000);

        return () => clearInterval(interval);

    }, [category]);

    return (
        <Container maxWidth="md">

            <div className="mainContent_container">

                {/* LEFT */}
                <div className="mainContent_left">

                    {/* CATEGORY */}
                    {category === 0 ? (
                        <FriendCard />
                    ) : (
                        <div
                            className="mainContent_return"
                            onClick={() => dispatch(updatePostCategory(0))}
                        >
                            <BsChevronLeft />
                            <span>{categoryMap[category]}</span>
                        </div>
                    )}

                    {/* 🔥 MANUAL REFRESH */}
                    <div
                        style={{
                            textAlign: "center",
                            padding: "10px",
                            cursor: "pointer",
                            color: "#0095f6",
                            fontWeight: "600"
                        }}
                        onClick={() => getPosts(true)}
                    >
                        Refresh Posts
                    </div>

                    {/* POSTS */}
                    {posts.map((post) => (
                        <PostCard
                            key={post.postId}
                            postInfo={post}
                            setDisplay={setDisplay}
                            setThreeDots={setThreeDots}
                        />
                    ))}

                    {/* LOADING */}
                    {loading && (
                        <p style={{ textAlign: "center" }}>
                            Loading...
                        </p>
                    )}

                </div>

                {/* RIGHT */}
                {width >= 960 && (
                    <div className="mainContent_right">
                        <Profile setSwitchAccount={setSwitchAccount} />
                        <SuggestionCard />
                        <MainFooter />
                    </div>
                )}

            </div>

        </Container>
    );
};

export default MainContent;