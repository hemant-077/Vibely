import React from 'react';
import "./SeeAll.css";

import Avatar from "@mui/material/Avatar";
import { followUser, unfollowUser } from "../../../api";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import Footer from "../../LoginPage/Footer/Footer";
import { updateSuggestionFollow } from "../../../redux/suggestionSlice";

const SeeAll = () => {

    const { suggestions } = useSelector(state => state.suggestion);
    const userInfo = useSelector(state => state.user);

    const navigate = useNavigate();
    const dispatch = useDispatch();

    /* ===== FOLLOW / UNFOLLOW ===== */
    const handleFollow = async (suggestion, index) => {

        const payload = { index, st: suggestion.followed };
        dispatch(updateSuggestionFollow(payload)); // optimistic UI

        try {
            if (suggestion.followed) {
                await unfollowUser({
                    followerId: userInfo.userId,
                    followeeId: suggestion.userId
                });
            } else {
                await followUser({
                    followerId: userInfo.userId,
                    followeeId: suggestion.userId,
                    followTimestamp: new Date().toISOString()
                });
            }
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div className="seeAll_ct">

            <div className="seeAll_wrapper">

                <h3 className="seeAll_title">Suggested</h3>

                {suggestions.map((s) => (

                    <div className="seeAll_list" key={s.userId}>

                        {/* LEFT */}
                        <div
                            className="seeAll_user"
                            onClick={() => navigate(`/${s.userName}`)}
                        >
                            <Avatar src={s.userAvatar} />

                            <div className="seeAll_text">
                                <span className="seeAll_username">{s.userName}</span>
                                <span className="seeAll_mutual">
                                    {s.mutual || "Suggested for you"}
                                </span>
                            </div>
                        </div>

                        {/* BUTTON */}
                        <button
                            className={`seeAll_btn ${s.followed ? "following" : "follow"}`}
                            onClick={() => handleFollow(s, suggestions.indexOf(s))}
                        >
                            {s.followed ? "Following" : "Follow"}
                        </button>

                    </div>

                ))}

            </div>

            <Footer />

        </div>
    );
};

export default SeeAll;