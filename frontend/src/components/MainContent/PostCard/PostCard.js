import React, { useEffect, useState, useCallback } from 'react';
import "./PostCard.css";

import { Avatar } from "@mui/material";
import { BsThreeDots, BsHeart, BsHeartFill, BsChat } from "react-icons/bs";
import { IoPaperPlaneOutline } from "react-icons/io5";
import { RiBookmarkFill, RiBookmarkLine } from "react-icons/ri";
import { AiOutlineSmile } from "react-icons/ai";

import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
    fetchCommentsByPostId,
    getLikesByPostId,
    checkIsLiked,
    checkIsSaved
} from "../../../api";

import { getMediaUrl } from "../../../utilities/mediaUrl";

/* 🔥 IMPORT COMPONENT */
import ThreeDots from "../ThreeDots/ThreeDots";

const PostCard = ({ postInfo, setDisplay }) => {

    const userInfo = useSelector(state => state.user);
    const navigate = useNavigate();

    /* 🔥 NEW STATES */
    const [threeDots, setThreeDots] = useState(false);
    const [unfollow, setUnfollow] = useState(false);

    const [comments, setComments] = useState([]);
    const [likes, setLikes] = useState([]);
    const [liked, setLiked] = useState(false);
    const [showAllComments, setShowAllComments] = useState(false);
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(true);

    /* IMAGE */
    const imageSrc = postInfo?.imageUrl
        ? getMediaUrl(postInfo.imageUrl)
        : "https://via.placeholder.com/600x600?text=No+Image";

    /* DATE */
    const formattedDate = postInfo?.postTimestamp
        ? new Date(postInfo.postTimestamp).toLocaleString()
        : "";

    /* FETCH */
    const loadData = useCallback(async () => {

        if (!postInfo?.postId) return;

        try {
            setLoading(true);

            const [c, l, likedRes, savedRes] = await Promise.all([
                fetchCommentsByPostId(postInfo.postId),
                getLikesByPostId(postInfo.postId),
                checkIsLiked({ userId: userInfo.userId, postId: postInfo.postId }),
                checkIsSaved({ userId: userInfo.userId, postId: postInfo.postId })
            ]);

            setComments(c.data || []);
            setLikes(l.data || []);
            setLiked(!!likedRes.data);
            setSaved(!!savedRes.data);

        } catch (err) {
            console.log(err);
        }

        setLoading(false);

    }, [postInfo?.postId, userInfo?.userId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    /* HANDLERS */
    const handleLike = () => setLiked(prev => !prev);
    const handleSave = () => setSaved(prev => !prev);

    const handleComment = () => {
        setDisplay && setDisplay(true);
    };

    const handleShare = () => {
        navigate("/direct");
    };

    if (loading) return <div className="postCard_loader">Loading...</div>;

    return (
        <div className="postCard_container">

            {/* HEADER */}
            <div className="postCard_header">

                <div className="postCard_user">
                    <Avatar src={getMediaUrl(postInfo.userAvatar)} />
                    <div className="postCard_userInfo">
                        <span className="postCard_username">{postInfo.userName}</span>
                        <span className="postCard_location">
                            {postInfo.postLocation || "Meerut"}
                        </span>
                    </div>
                </div>

                {/* 🔥 THREE DOT */}
                <div className="threeDotWrapper">
                    <BsThreeDots
                        className="postCard_more"
                        onClick={(e) => {
                            e.stopPropagation();
                            setThreeDots(true);
                        }}
                    />
                </div>

            </div>

            {/* IMAGE */}
            <img
                src={imageSrc}
                alt="post"
                className="postCard_image"
            />

            {/* ACTIONS */}
            <div className="postCard_actions">

                <div className="postCard_leftIcons">
                    <div onClick={handleLike}>
                        {liked ? <BsHeartFill className="liked"/> : <BsHeart />}
                    </div>

                    <div onClick={handleComment}>
                        <BsChat />
                    </div>

                    <div onClick={handleShare}>
                        <IoPaperPlaneOutline />
                    </div>
                </div>

                <div onClick={handleSave}>
                    {saved ? <RiBookmarkFill /> : <RiBookmarkLine />}
                </div>

            </div>

            {/* LIKES */}
            <div className="postCard_likes">
                {likes.length > 0 && (
                    <>Liked by <b>{likes[0]?.userName}</b></>
                )}
            </div>

            {/* COMMENTS */}
            <div className="postCard_comments">

                {comments.length > 1 && !showAllComments && (
                    <div
                        className="view_all_comments"
                        onClick={() => setShowAllComments(true)}
                    >
                        View all {comments.length} comments
                    </div>
                )}

                {(showAllComments ? comments : comments.slice(0, 1)).map(c => (
                    <div key={c.commentId}>
                        <b>{c.commenterName}</b> {c.commentContent}
                    </div>
                ))}

            </div>

            {/* DATE */}
            <div className="postCard_date">{formattedDate}</div>

            {/* INPUT */}
            <div className="postCard_comment">
                <AiOutlineSmile />
                <input placeholder="Add a comment..." />
                <button>Post</button>
            </div>

            {/* 🔥 THREE DOT MODAL */}
            {threeDots && (
                <ThreeDots
                    setThreeDots={setThreeDots}
                    setUnfollow={setUnfollow}
                    setDisplay={setDisplay}
                />
            )}

        </div>
    );
};

export default PostCard;