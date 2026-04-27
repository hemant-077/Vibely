import React, { useEffect, useState } from 'react';
import "./ThreeDots.css";

import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { checkIsFollowing, followUser, unfollowUser } from "../../../api";

const ThreeDots = ({ setThreeDots, setUnfollow, setDisplay }) => {

    const { postInfo } = useSelector(state => state.post);
    const userInfo = useSelector(state => state.user);

    const navigate = useNavigate();

    const [following, setFollowing] = useState(false);
    const [loading, setLoading] = useState(false);

    /* ===== CHECK FOLLOW ===== */
    useEffect(() => {
        const check = async () => {
            try {
                const res = await checkIsFollowing({
                    followerId: userInfo.userId,
                    followeeId: postInfo.userId
                });
                setFollowing(res.data);
            } catch (err) {
                console.log(err);
            }
        };

        if (userInfo.userId && postInfo.userId) {
            check();
        }
    }, [userInfo.userId, postInfo.userId]);

    /* ===== FOLLOW TOGGLE ===== */
    const handleFollow = async () => {
        if (loading) return;

        setLoading(true);

        try {
            if (following) {
                setUnfollow(true); // open confirm modal
            } else {
                await followUser({
                    followerId: userInfo.userId,
                    followeeId: postInfo.userId,
                    followTimestamp: new Date().toISOString()
                });

                setFollowing(true);
            }

            setThreeDots(false);

        } catch (err) {
            console.log(err);
        }

        setLoading(false);
    };
    useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
        document.body.style.overflow = "auto";
    };
}, []);

    /* ===== COPY LINK ===== */
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(
                `${window.location.origin}/p/${postInfo.postId}`
            );

            setThreeDots(false);
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div className="threeDots_container" onClick={() => setThreeDots(false)}>

            <div
                className="threeDots_main"
                onClick={(e) => e.stopPropagation()}
            >

                {/* FOLLOW / UNFOLLOW */}
                <div
                    className="danger"
                    onClick={handleFollow}
                >
                    {following ? "Unfollow" : "Follow"}
                </div>

                {/* GO TO POST */}
                <div onClick={() => {
                    navigate(`/p/${postInfo.postId}`);
                    setDisplay(false);
                    setThreeDots(false);
                }}>
                    Go to post
                </div>

                {/* COPY LINK */}
                <div onClick={handleCopy}>
                    Copy link
                </div>

                {/* CANCEL */}
                <div onClick={() => setThreeDots(false)}>
                    Cancel
                </div>

            </div>

        </div>
    );
};

export default ThreeDots;