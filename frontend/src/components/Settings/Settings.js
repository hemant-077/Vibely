import React, {useEffect, useRef, useState} from 'react';
import "./Settings.css"
import {Avatar} from "@mui/material";

import {updateInSettings, uploadProfilePhoto} from "../../api";
import {useDispatch, useSelector} from "react-redux";
import {update} from "../../redux/userSlice";
import {useNavigate} from "react-router-dom";
import {getMediaUrl} from "../../utilities/mediaUrl";


const Settings = () => {

    const userInfo = useSelector(state => state.user)
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [state, setState] = useState(0);
    const [avatar, setAvatar] = useState(null)
    const [selectedAvatarFile, setSelectedAvatarFile] = useState(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [updateInfo, setUpdateInfo] = useState({
        fullName:'',
        website: '',
        bio:'',
        avatar:'',
        phoneNumber:''
    });



    useEffect(() => {
        if(userInfo.userName){
            setAvatar(userInfo.avatar)
            setUpdateInfo({fullName: userInfo.fullName, website: userInfo.website, bio: userInfo.bio, avatar: userInfo.avatar, phoneNumber: userInfo.phoneNumber})
        }
    },[userInfo.userName])


    const hiddenFileInput = useRef(null);

    const handleChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setSelectedAvatarFile(file);
        setAvatar(URL.createObjectURL(file));
    }



    const handleClick = async (e) => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            let avatarUrl = updateInfo.avatar;
            if (selectedAvatarFile) {
                const photoFormData = new FormData();
                photoFormData.append("userName", userInfo.userName);
                photoFormData.append("file", selectedAvatarFile);
                const uploadResponse = await uploadProfilePhoto(photoFormData);
                avatarUrl = uploadResponse.data.avatar;
            }

            const formData = {
                userName:userInfo.userName,
                avatar:avatarUrl,
                fullName: updateInfo.fullName,
                bio: updateInfo.bio,
                website: updateInfo.website,
                phoneNumber: updateInfo.phoneNumber
            }

            await updateInSettings(formData);
            dispatch(update({...userInfo, ...formData}));
            alert("Update success.")
            navigate(`/${userInfo.userName}`);
        } catch (error) {
            console.log(error);
            alert("Update failed. Please try again.")
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div>
            <div style={{height:"calc(100vh - 60px)", display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center"}}>
                <div className="setting_ct">
                    <div className="setting_left">
                        <div className="setting_s" onClick={() => {setState(0)}} style={{fontWeight:`${state === 0 ? 'bold' : 'unset'}`}}>Edit Profile</div>
                        {/*<div className="setting_s" onClick={() => {setState(1)}} style={{fontWeight:`${state === 1 ? 'bold' : 'unset'}`}}>Change Password</div>*/}
                    </div>
                    <div className="setting_right">
                        <div className="setting_right_li">
                            <div className="setting_right_left" >
                                <Avatar style={{width:"45px", height:"45px"}} src={getMediaUrl(avatar)}/>
                            </div>
                            <div className="setting_right_right">
                                <div style={{fontSize:"1.2rem", fontWeight:"bold"}}>{userInfo.userName}</div>
                                <div style={{color:"rgb(66,148,239)", fontWeight:"600"}}
                                     className="change"
                                     onClick={() => {
                                         hiddenFileInput.current.click();
                                     }}
                                >Change profile photo</div>
                            </div>
                        </div>

                        <div className="setting_right_li">
                            <div className="setting_right_left">Name</div>
                            <div className="setting_right_right">
                                <input value={updateInfo.fullName} onChange={e=>setUpdateInfo({...updateInfo, fullName: e.target.value})}/>
                            </div>
                        </div>

                        <div className="setting_right_li">
                            <div className="setting_right_left"/>
                            <div className="setting_right_right">
                                <div className="setting_text">
                                    Help people discover your account by using the name you're known by: either your full name, nickname, or business name.
                                </div>
                            </div>
                        </div>

                        <div className="setting_right_li">
                            <div className="setting_right_left">Username</div>
                            <div className="setting_right_right">
                                <input
                                    value={userInfo.userName}
                                disabled/></div>
                        </div>

                        <div className="setting_right_li">
                            <div className="setting_right_left"/>
                            <div className="setting_right_right">
                                <div className="setting_text">
                                    You are not allowed to change your username in this app.
                                </div>
                            </div>
                        </div>

                        <div className="setting_right_li">
                            <div className="setting_right_left">Website</div>
                            <div className="setting_right_right">
                                <input value={updateInfo.website} onChange={e=>setUpdateInfo({...updateInfo, website: e.target.value})}/>
                            </div>
                        </div>

                        <div className="setting_right_li">
                            <div className="setting_right_left">Bio</div>
                            <div className="setting_right_right">
                                <textarea value={updateInfo.bio} onChange={e=>setUpdateInfo({...updateInfo, bio: e.target.value})}/>
                            </div>
                        </div>

                        <div className="setting_right_li">
                            <div className="setting_right_left"/>
                            <div className="setting_right_right">
                                <div className="setting_text">
                                    {/*<div style={{transform:"translate(0, -0.8rem)"}}>1/150</div>*/}
                                    <div>
                                        <div style={{fontWeight:"bold"}}>Personal information</div>
                                        <div>Provide your personal information, even if the account is used for a business, a pet or something else. This won't be a part of your public profile.
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>


                        <div className="setting_right_li">
                            <div className="setting_right_left">Email</div>
                            <div className="setting_right_right"><input value={userInfo.email} disabled/></div>
                        </div>



                        <div className="setting_right_li">
                            <div className="setting_right_left"/>
                            <div className="setting_right_right">
                                <div className="setting_text">
                                    You are not allowed to change your email in this app.
                                </div>
                            </div>
                        </div>


                        <div className="setting_right_li">
                            <div className="setting_right_left">Phone Number</div>
                            <div className="setting_right_right">
                                <input value={updateInfo.phoneNumber} onChange={e=>setUpdateInfo({...updateInfo, phoneNumber: e.target.value})}/>
                            </div>
                        </div>

                        <input
                            type="file"
                            accept="image/*"
                            ref={hiddenFileInput}
                            style={{display: 'none'}}
                            onChange={handleChange}
                        />

                        <div className="setting_right_li">
                            <div className="setting_right_left"/>
                            <div className="setting_right_right">
                                <div className="setting_button" onClick={handleClick}>
                                    {isSubmitting ? "Saving..." : "Submit"}
                                </div>
                            </div>
                        </div>

                    </div>

                </div>
            </div>
        </div>

    );
};

export default Settings;
