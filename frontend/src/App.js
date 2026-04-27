import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import { FiBookmark, FiCamera, FiCompass, FiEdit2, FiHeart, FiHome, FiLogOut, FiMessageCircle, FiPlusSquare, FiSearch, FiSettings, FiUser } from "react-icons/fi";

const API_URL = process.env.REACT_APP_API_URL || process.env.REACT_APP_baseURL || "http://localhost:8080";

function asset(path) {
  if (!path) return "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80";
  return path.startsWith("http") ? path : `${API_URL}${path}`;
}

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const headers = options.body instanceof FormData ? {} : { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_URL}/api${path}`, { ...options, cache: "no-store", headers: { ...headers, ...options.headers } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", username: "", email: "", emailOrUsername: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await request(`/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST",
        body: JSON.stringify(form)
      });
      localStorage.setItem("token", data.token);
      onAuth(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="phone-preview">
        <div className="preview-top" />
        <img src="https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=700&q=80" alt="Vibely style preview" />
      </section>
      <section className="auth-card">
        <h1>Vibely</h1>
        <form onSubmit={submit}>
          {mode === "signup" && (
            <>
              <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <input placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
              <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </>
          )}
          {mode === "login" && (
            <input placeholder="Email or username" value={form.emailOrUsername} onChange={(e) => setForm({ ...form, emailOrUsername: e.target.value })} required />
          )}
          <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength="6" />
          {error && <div className="error">{error}</div>}
          <button disabled={loading}>{loading ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}</button>
        </form>
        <div className="switch-auth">
          {mode === "login" ? "No account?" : "Already registered?"}
          <button onClick={() => setMode(mode === "login" ? "signup" : "login")}>{mode === "login" ? "Create one" : "Log in"}</button>
        </div>
      </section>
    </main>
  );
}

function Nav({ user, view, setView, logout, unreadCount }) {
  const items = [
    ["feed", FiHome, "Home"],
    ["explore", FiCompass, "Explore"],
    ["create", FiPlusSquare, "Create"],
    ["messages", FiMessageCircle, "Messages"],
    ["profile", FiUser, "Profile"],
    ["settings", FiSettings, "Settings"]
  ];
  return (
    <aside className="nav">
      <h2>Vibely</h2>
      {items.map(([id, Icon, label]) => (
        <button key={id} className={view === id ? "active" : ""} onClick={() => setView(id)}>
          <span className="nav-icon"><Icon />{id === "messages" && unreadCount > 0 && <i />}</span> <span>{label}</span>
        </button>
      ))}
      <button onClick={logout}><FiLogOut /> <span>Logout</span></button>
      <div className="mini-profile"><img src={asset(user.avatar)} alt="" /><div><strong>{user.username}</strong><small>{user.name}</small></div></div>
    </aside>
  );
}

function PostCard({ post, user, refresh, openProfile }) {
  const [comment, setComment] = useState("");
  const liked = post.likes?.some((id) => String(id) === String(user._id));
  const saved = user.savedPosts?.some((id) => String(id) === String(post._id));

  async function action(path) {
    await request(path, { method: "POST" });
    refresh();
  }

  async function addComment(e) {
    e.preventDefault();
    if (!comment.trim()) return;
    await request(`/posts/${post._id}/comments`, { method: "POST", body: JSON.stringify({ text: comment }) });
    setComment("");
    refresh();
  }

  return (
    <article className="post">
      <header>
        <button className="identity-button" onClick={() => openProfile(post.author?.username)}>
          <img src={asset(post.author?.avatar)} alt="" />
          <strong>@{post.author?.username}</strong>
        </button>
        <span>{post.location}</span>
      </header>
      <img className="post-img" src={asset(post.image)} alt={post.caption || "Post"} />
      <div className="actions">
        <button className={liked ? "hot" : ""} onClick={() => action(`/posts/${post._id}/like`)}><FiHeart /></button>
        <button><FiMessageCircle /></button>
        <button className={saved ? "hot" : ""} onClick={() => action(`/posts/${post._id}/save`)}><FiBookmark /></button>
      </div>
      <strong>{post.likes?.length || 0} likes</strong>
      <p><button className="text-link" onClick={() => openProfile(post.author?.username)}>{post.author?.username}</button> {post.caption}</p>
      <div className="comments">
        {post.comments?.slice(-3).map((c) => (
          <p key={c._id}>
            <button className="text-link" onClick={() => openProfile(c.user?.username)}>{c.user?.username}</button> {c.text}
          </p>
        ))}
      </div>
      <form className="comment-form" onSubmit={addComment}>
        <input placeholder="Add a comment..." value={comment} onChange={(e) => setComment(e.target.value)} />
        <button>Post</button>
      </form>
    </article>
  );
}

function Feed({ posts, user, refresh, suggestions, follow, openProfile }) {
  return (
    <div className="layout">
      <section className="feed">{posts.map((post) => <PostCard key={post._id} post={post} user={user} refresh={refresh} openProfile={openProfile} />)}</section>
      <aside className="side-panel">
        <h3>Suggestions</h3>
        {suggestions.map((u) => (
          <div className="suggestion" key={u._id}>
            <button className="identity-button" onClick={() => openProfile(u.username)}>
              <img src={asset(u.avatar)} alt="" />
              <span><b>{u.username}</b><small>{u.name}</small></span>
            </button>
            <button onClick={() => follow(u._id)}>Follow</button>
          </div>
        ))}
      </aside>
    </div>
  );
}

function Explore({ posts }) {
  return <section className="grid-view">{posts.map((post) => <img key={post._id} src={asset(post.image)} alt={post.caption || "Explore"} />)}</section>;
}

function CreatePost({ refresh, setView }) {
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");

  async function submit(e) {
    e.preventDefault();
    const form = new FormData();
    form.append("image", file);
    form.append("caption", caption);
    form.append("location", location);
    await request("/posts", { method: "POST", body: form });
    setCaption("");
    setLocation("");
    setFile(null);
    await refresh();
    setView("feed");
  }

  return (
    <section className="composer">
      <h2>Create new post</h2>
      <form onSubmit={submit}>
        <label className="upload-box"><FiCamera /> {file ? file.name : "Choose photo"}<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} required /></label>
        <input placeholder="Caption" value={caption} onChange={(e) => setCaption(e.target.value)} />
        <input placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
        <button>Share</button>
      </form>
    </section>
  );
}

function Profile({ user, profile, setUser, refresh, follow }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [bio, setBio] = useState("");
  const [name, setName] = useState("");

  useEffect(() => {
    if (!profile?.user) return;
    setBio(profile.user.bio || "");
    setName(profile.user.name || "");
    setAvatar(null);
  }, [profile]);

  if (!profile) return null;
  const isMe = profile.user._id === user._id;
  const isFollowing = user.following?.some((id) => String(id) === String(profile.user._id));

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const body = new FormData();
      body.append("name", name);
      body.append("bio", bio);
      if (avatar) body.append("avatar", avatar);
      const data = await request("/users/me/profile", { method: "PATCH", body });
      setUser(data.user);
      setEditing(false);
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="profile">
      <div className="profile-head">
        <div className="profile-photo-wrap">
          <img src={avatar ? URL.createObjectURL(avatar) : asset(profile.user.avatar)} alt="" />
          {editing && (
            <label className="photo-edit">
              <FiCamera />
              <input type="file" accept="image/*" onChange={(e) => setAvatar(e.target.files[0])} />
            </label>
          )}
        </div>
        <div>
          <div className="profile-title">
            <h2>{profile.user.username}</h2>
            {isMe && !editing && <button onClick={() => setEditing(true)}><FiEdit2 /> Edit profile</button>}
          </div>
          {editing ? (
            <form className="profile-edit-form" onSubmit={saveProfile}>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" required />
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Bio" maxLength="160" />
              <div className="profile-edit-actions">
                <button type="button" onClick={() => setEditing(false)}>Cancel</button>
                <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save profile"}</button>
              </div>
            </form>
          ) : (
            <>
              <p>{profile.user.bio || "No bio yet"}</p>
              <strong>{profile.posts.length} posts</strong><strong>{profile.user.followers?.length || 0} followers</strong><strong>{profile.user.following?.length || 0} following</strong>
              {!isMe && <button onClick={() => follow(profile.user._id)}>{isFollowing ? "Unfollow" : "Follow"}</button>}
            </>
          )}
        </div>
      </div>
      <Explore posts={profile.posts} refresh={refresh} />
    </section>
  );
}

function Messages({ user, users, onUnreadChange, openProfile }) {
  const [messages, setMessages] = useState([]);
  const [receiver, setReceiver] = useState("");
  const [text, setText] = useState("");

  async function load() {
    const data = await request("/messages");
    setMessages(data.messages);
    onUnreadChange(data.unreadCount || 0);
  }
  useEffect(() => { load(); }, []);

  const conversationUsers = useMemo(() => {
    const people = [...users];
    messages.forEach((message) => {
      const other = String(message.sender._id) === String(user._id) ? message.receiver : message.sender;
      if (other && !people.some((person) => String(person._id) === String(other._id))) people.push(other);
    });
    return people;
  }, [messages, user._id, users]);

  useEffect(() => {
    if (!receiver && conversationUsers[0]) setReceiver(conversationUsers[0]._id);
  }, [conversationUsers, receiver]);

  const activeUser = conversationUsers.find((person) => String(person._id) === String(receiver));
  const activeMessages = messages
    .filter((message) => String(message.sender._id) === String(receiver) || String(message.receiver._id) === String(receiver))
    .slice()
    .reverse();
  const unreadByUser = useMemo(() => {
    return messages.reduce((acc, message) => {
      if (String(message.receiver._id) === String(user._id) && !message.read) {
        acc[message.sender._id] = (acc[message.sender._id] || 0) + 1;
      }
      return acc;
    }, {});
  }, [messages, user._id]);

  useEffect(() => {
    if (!receiver || !unreadByUser[receiver]) return;
    request(`/messages/${receiver}/read`, { method: "PATCH" })
      .then((data) => {
        onUnreadChange(data.count || 0);
        return load();
      })
      .catch(() => {});
  }, [receiver, unreadByUser, onUnreadChange]);

  async function send(e) {
    e.preventDefault();
    await request("/messages", { method: "POST", body: JSON.stringify({ receiver, text }) });
    setText("");
    load();
  }

  return (
    <section className="messages">
      <aside className="dm-list">
        <div className="dm-list-head">
          <h2>{user.username}</h2>
          <span>Messages</span>
        </div>
        <div className="dm-people">
          {conversationUsers.map((person) => (
            <button key={person._id} className={String(receiver) === String(person._id) ? "active" : ""} onClick={() => setReceiver(person._id)}>
              <img src={asset(person.avatar)} alt="" />
              <span><b>{person.username}</b><small>{person.name}</small></span>
              {unreadByUser[person._id] > 0 && <i className="dm-unread-dot" />}
            </button>
          ))}
          {conversationUsers.length === 0 && <p className="dm-empty-list">Follow or search users to start a chat.</p>}
        </div>
      </aside>

      <div className="dm-chat">
        {activeUser ? (
          <>
            <header className="dm-chat-head">
              <button className="identity-button" onClick={() => openProfile(activeUser.username)}>
                <img src={asset(activeUser.avatar)} alt="" />
                <span><b>{activeUser.username}</b><small>{activeUser.name}</small></span>
              </button>
            </header>
            <div className="dm-thread">
              {activeMessages.length === 0 && (
                <div className="dm-start">
                  <img src={asset(activeUser.avatar)} alt="" />
                  <h3>{activeUser.username}</h3>
                  <p>Send a message to start the conversation.</p>
                </div>
              )}
              {activeMessages.map((m) => {
                const mine = String(m.sender._id) === String(user._id);
                return <div className={`dm-bubble ${mine ? "mine" : "theirs"}`} key={m._id}>{m.text}</div>;
              })}
            </div>
            <form className="dm-composer" onSubmit={send}>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Message..." required />
              <button>Send</button>
            </form>
          </>
        ) : (
          <div className="dm-placeholder">
            <FiMessageCircle />
            <h3>Your messages</h3>
            <p>Select a user from suggestions or search people first.</p>
          </div>
        )}
      </div>
    </section>
  );
}

function Settings({ user, setUser }) {
  const [form, setForm] = useState({ name: user.name, bio: user.bio || "", website: user.website || "" });
  const [avatar, setAvatar] = useState(null);

  async function save(e) {
    e.preventDefault();
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => body.append(k, v));
    if (avatar) body.append("avatar", avatar);
    const data = await request("/users/me/profile", { method: "PATCH", body });
    setUser(data.user);
  }

  return (
    <section className="settings">
      <h2>Edit profile</h2>
      <form onSubmit={save}>
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="Website" />
        <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Bio" />
        <input type="file" accept="image/*" onChange={(e) => setAvatar(e.target.files[0])} />
        <button>Save changes</button>
      </form>
    </section>
  );
}

function AppShell({ user, setUser }) {
  const [view, setView] = useState("feed");
  const [posts, setPosts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [profile, setProfile] = useState(null);
  const [selectedProfileUsername, setSelectedProfileUsername] = useState(user.username);
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const allKnownUsers = useMemo(() => [...suggestions, ...users].filter((u, i, arr) => arr.findIndex((x) => x._id === u._id) === i), [suggestions, users]);

  async function refresh() {
    const profileUsername = view === "profile" ? selectedProfileUsername : user.username;
    const [feedData, suggestionData, profileData] = await Promise.all([
      request(view === "explore" ? "/posts/explore" : "/posts/feed"),
      request("/users/suggestions"),
      request(`/users/${profileUsername}`)
    ]);
    setPosts(feedData.posts);
    setSuggestions(suggestionData.users);
    setProfile(profileData);
  }

  async function openProfile(username) {
    if (!username) return;
    const data = await request(`/users/${username}`);
    setSelectedProfileUsername(username);
    setProfile(data);
    setQuery("");
    setView("profile");
  }

  function changeView(nextView) {
    if (nextView === "profile") {
      openProfile(user.username);
      return;
    }
    setView(nextView);
  }

  async function refreshUnread() {
    const data = await request("/messages/unread-count");
    setUnreadCount(data.count || 0);
  }

  async function search(value) {
    setQuery(value);
    const data = await request(`/users/search?q=${encodeURIComponent(value)}`);
    setUsers(data.users);
  }

  async function follow(id) {
    const data = await request(`/users/${id}/follow`, { method: "POST" });
    setUser(data.user);
    refresh();
  }

  useEffect(() => { refresh(); }, [view, selectedProfileUsername]);
  useEffect(() => {
    refreshUnread();
    const timer = setInterval(refreshUnread, 12000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="app-shell">
      <Nav user={user} view={view} setView={changeView} unreadCount={unreadCount} logout={() => { localStorage.removeItem("token"); window.location.reload(); }} />
      <main className="content">
        <div className="topbar"><FiSearch /><input placeholder="Search people" value={query} onChange={(e) => search(e.target.value)} /></div>
        {query && <div className="search-results">{users.map((u) => <button key={u._id} onClick={() => openProfile(u.username)}><img src={asset(u.avatar)} alt="" />@{u.username}</button>)}</div>}
        {view === "feed" && <Feed posts={posts} user={user} refresh={refresh} suggestions={suggestions} follow={follow} openProfile={openProfile} />}
        {view === "explore" && <Explore posts={posts} />}
        {view === "create" && <CreatePost refresh={refresh} setView={setView} />}
        {view === "profile" && <Profile user={user} profile={profile} setUser={setUser} refresh={refresh} follow={follow} />}
        {view === "messages" && <Messages user={user} users={allKnownUsers} onUnreadChange={setUnreadCount} openProfile={openProfile} />}
        {view === "settings" && <Settings user={user} setUser={setUser} />}
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("token")));

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    request("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading Vibely...</div>;
  return user ? <AppShell user={user} setUser={setUser} /> : <AuthScreen onAuth={setUser} />;
}
