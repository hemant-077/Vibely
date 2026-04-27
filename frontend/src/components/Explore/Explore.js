import React, { useEffect, useState, useCallback, useRef } from 'react';
import "./Explore.css"
import { ImageList, ImageListItem } from "@mui/material";
import { getSamplePosts, getUserById } from "../../api";
import { useDispatch } from "react-redux";
import { updateStateSimple } from "../../redux/navbarStatusSlice";
import { updatePost } from "../../redux/postSlice";

const Explore = ({ setDisplay }) => {

    const dispatch = useDispatch();

    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(false);

    const loaderRef = useRef(null);
    const observerRef = useRef(null);
    const fetchingRef = useRef(false); // 🔥 prevent multiple calls

    /* ================= NAVBAR ================= */
    useEffect(() => {
        dispatch(updateStateSimple('explore'));
    }, [dispatch]);

    /* ================= GRID PATTERN ================= */
    const pattern = [
        { rows: 2, cols: 2 },
        { rows: 1, cols: 1 },
        { rows: 1, cols: 2 },
        { rows: 1, cols: 1 },
    ];

    /* ================= FETCH POSTS ================= */
    const getPosts = useCallback(async () => {

        if (fetchingRef.current) return; // 🔥 stop repeat calls

        fetchingRef.current = true;
        setLoading(true);

        try {
            const res = await getSamplePosts(12);

            if (!res.data) return;

            const newPosts = res.data.map((p, i) => ({
                ...p,
                ...pattern[i % pattern.length]
            }));

            /* 🔥 REMOVE DUPLICATES */
            setPosts(prev => {
                const ids = new Set(prev.map(p => p.postId));
                const filtered = newPosts.filter(p => !ids.has(p.postId));
                return [...prev, ...filtered];
            });

        } catch (err) {
            console.log(err);
        }

        setLoading(false);
        fetchingRef.current = false;

    }, []);

    /* ================= INITIAL LOAD ================= */
    useEffect(() => {
        getPosts();
    }, []);

    /* ================= INFINITE SCROLL ================= */
    useEffect(() => {

        if (!loaderRef.current) return;

        observerRef.current = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    getPosts();
                }
            },
            { rootMargin: "200px" }
        );

        observerRef.current.observe(loaderRef.current);

        return () => observerRef.current.disconnect();

    }, [getPosts]);

    /* ================= UI ================= */
    return (
        <div className="explore_ct">

            <div className="explore_wrapper">

                <ImageList
                    variant="quilted"
                    cols={4}
                    rowHeight={250}
                    gap={12}
                >
                    {posts.map((item, index) => (
                        <ImageListItem
                            key={`${item.postId}-${index}`}
                            cols={item.cols || 1}
                            rows={item.rows || 1}
                        >
                            <img
                                src={item.imageUrl}
                                alt="post"
                                loading="lazy"
                                className="explore_click"
                                onError={(e) => {
                                    e.target.src = "https://via.placeholder.com/300";
                                }}
                                onClick={async () => {
                                    const res = await getUserById(item.userId);

                                    dispatch(updatePost({
                                        ...item,
                                        ...res.data
                                    }));

                                    setDisplay(true);
                                }}
                            />
                        </ImageListItem>
                    ))}
                </ImageList>

                {/* LOADER */}
                <div ref={loaderRef} className="explore_loader"></div>

                {loading && <p className="explore_text">Loading...</p>}

            </div>

        </div>
    );
};

export default Explore;