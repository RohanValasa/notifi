import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "../api";
import "../Home.css";
import Fuse from "fuse.js";

function Dashboard() {
  const navigate = useNavigate();

  const [active, setActive] = useState("Notes");
  const [avatarId, setAvatarId] = useState(localStorage.getItem("avatarId") || null);
  const avatarInputRef = useRef(null);
  
  useEffect(() => {
    const currentUser = localStorage.getItem("username");
    if(currentUser){
       axios.get(`${API}/api/user/${currentUser}`)
         .then(res => {
            if(res.data && res.data.avatarId){
               setAvatarId(res.data.avatarId);
               localStorage.setItem("avatarId", res.data.avatarId);
            }
         }).catch(() => {});
    }
  }, []);

  const handleAvatarUpload = async (e) => {
     const fileObj = e.target.files[0];
     if(!fileObj) return;

     const currentUser = localStorage.getItem("username");
     const formData = new FormData();
     formData.append("file", fileObj);
     formData.append("uname", currentUser);

     try {
        const response = await axios.post(`${API}/api/user/upload-avatar`, formData);
        if(response.data && response.data !== "Upload failed") {
           setAvatarId(response.data);
           localStorage.setItem("avatarId", response.data);
           alert("Profile photo updated instantly!");
        } else {
           alert("Failed to upload");
        }
     } catch(err) {
        alert("Server error uploading avatar");
     }
  };

  const handleRemoveAvatar = async () => {
     if(!window.confirm("Remove profile photo?")) return;
     const currentUser = localStorage.getItem("username");
     try {
        await axios.delete(`${API}/api/user/remove-avatar/${currentUser}`);
        setAvatarId(null);
        localStorage.removeItem("avatarId");
     } catch(err) {
        alert("Failed to remove photo");
     }
  };
  const [profileOpen, setProfileOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [userType, setUserType] = useState("anonymous");

  const [name, setName] = useState("");
  const [projectView, setProjectView] = useState("");
  const [lecturer, setLecturer] = useState("");
  const [branch, setBranch] = useState("");
  const [subject, setSubject] = useState("");
  const [term, setTerm] = useState("");
  const [batch, setBatch] = useState("");
  const [description, setDescription] = useState("");

  const [file, setFile] = useState(null);
  const [viewedIdea, setViewedIdea] = useState(null);
  const [files, setFiles] = useState([]);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("averageRating");
  const [searchResults, setSearchResults] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(localStorage.getItem("theme") === "dark");
  const toggleTheme = () => {
     const newTheme = !isDarkMode ? "dark" : "light";
     setIsDarkMode(!isDarkMode);
     localStorage.setItem("theme", newTheme);
  };

  // Custom Modal States
  const [creativeModal, setCreativeModal] = useState(null); 
  // "profile" | "settings" | "updateUname" | "updateEmail" | "updatePass" | "deleteDocs" | null

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [userDocs, setUserDocs] = useState([]);

  // FETCH DATA
  useEffect(() => {
    axios.get(`${API}/api/resources`)
      .then(res => setFiles(res.data))
      .catch(err => console.log(err));

    const storedType = localStorage.getItem("userType");
    if(storedType) {
      setUserType(storedType);
    }
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setSearchResults([]);
      return;
    }
    const fuse = new Fuse(files, {
      keys: ["name", "subject", "lecturer", "branch", "uploadedBy"],
      threshold: 0.4, 
    });
    const results = fuse.search(searchTerm);
    setSearchResults(results.map(r => r.item));
  }, [searchTerm, files]);

  const handleUploadClick = () => {
    if(userType === "anonymous"){
      navigate("/signin");
    } else {
      setUploadOpen(true);
    }
  };

  const handleUpload = async () => {
    try {
      const username = localStorage.getItem("username");
      const formData = new FormData();
      formData.append("uploadedBy", username);

      if(active === "Notes"){
        formData.append("type", "Notes");
        formData.append("file", file);
        formData.append("name", name);
        formData.append("lecturer", lecturer);
        formData.append("branch", branch);
        formData.append("subject", subject);
      }
      if(active === "PYQs"){
        formData.append("type", "PYQs");
        formData.append("file", file);
        formData.append("subject", subject);
        formData.append("term", term);
        formData.append("batch", batch);
      }
      if(active === "Projects"){
        if(!file) {
          setCreativeModal("shareIdea");
          setUploadOpen(false);
          return;
        } else {
          formData.append("type", "Abstracts");
          formData.append("file", file);
          formData.append("name", name);
          formData.append("subject", subject || name);
          formData.append("description", description);
        }
      }

      if ((active === "Notes" || active === "PYQs") && !file) { alert("Please choose a PDF file"); return; }
      const up = await axios.post(`${API}/api/upload`, formData);
      if (up.data !== "Upload successful") { alert(up.data); return; }
      alert("Upload Successful");
      setUploadOpen(false);
      setFile(null); setName(""); setLecturer(""); setBranch(""); setSubject(""); setTerm(""); setBatch(""); setDescription("");

      const res = await axios.get(`${API}/api/resources`);
      setFiles(res.data);
    } catch(error) {
      alert("Upload Failed");
    }
  };

  const submitIdea = async () => {
    try {
      const username = localStorage.getItem("username");
      const formData = new FormData();
      formData.append("uploadedBy", username);
      formData.append("type", "Ideas");
      formData.append("name", name || "Untitled Idea");
      formData.append("description", description);

      await axios.post(`${API}/api/upload`, formData);
      setCreativeModal(null);
      setDescription("");
      setName("");

      const res = await axios.get(`${API}/api/resources`);
      setFiles(res.data);
    } catch(err) {
      alert("Failed to share idea");
    }
  };

  const openDeleteModal = () => {
    const username = localStorage.getItem("username");
    const docs = files.filter(f => f.uploadedBy === username);
    setUserDocs(docs);
    setCreativeModal("deleteDocs");
    setSettingsOpen(false);
  };

  const deleteDocument = async (doc) => {
    try {
      await axios.delete(`${API}/api/user/delete-doc/${doc.id}`, { params: { username: localStorage.getItem("username") } });
      setFiles(prev => prev.filter(f => f.id !== doc.id));
      setUserDocs(prev => prev.filter(f => f.id !== doc.id));
      // Optionally show a quick success toast here
    } catch (err) {
      alert("Delete failed");
    }
  };

  const submitSettingChange = async (type) => {
    const inputField = document.getElementById("settingInput1").value;
    const inputField2 = document.getElementById("settingInput2")?.value;
    const username = localStorage.getItem("username");

    try {
      if (type === "updateUname") {
        if(!inputField) return;
        await axios.put(`${API}/api/user/update-username`, null, {
          params: { oldUname: username, newUname: inputField }
        });
        localStorage.setItem("username", inputField);
        setCreativeModal(null);
      } 
      else if (type === "updateEmail") {
        if(!inputField) return;
        await axios.put(`${API}/api/user/update-email`, null, {
          params: { uname: username, email: inputField }
        });
        setCreativeModal(null);
      }
      else if (type === "updatePass") {
        if(inputField !== inputField2) {
          alert("Passwords do not match!");
          return;
        }
        await axios.put(`${API}/api/user/update-password`, null, {
          params: { uname: username, password: inputField }
        });
        setCreativeModal(null);
      }
    } catch (err) {
      alert("Update failed. Make sure to check the server.");
    }
  };

  return (
    <div className={`dashboard-container ${isDarkMode ? "dark-theme" : ""}`}>
      
      {/* CREATIVE SIDEBAR */}
      <div className="dashboard-sidebar">
        <div className="dashboard-logo" onClick={() => navigate("/")} style={{cursor:"pointer"}}>
          NO<span>TIFI</span>
        </div>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", flex: 1 }}>
          <p style={{ fontSize: "12px", color: "#aaa", fontWeight: 800, marginLeft: "10px", marginTop: "20px" }}>MENU</p>
          {["Notes", "PYQs", "Projects"].map((item) => (
            <button
              key={item}
              className={`sidebar-btn ${active === item ? "active-btn" : ""}`}
              onClick={() => {
                setActive(item);
                if(item === "Projects") setProjectView("");
              }}
            >
              {item === "Notes" ? "📘" : item === "PYQs" ? "📄" : "📁"} {item}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <p style={{ fontSize: "12px", color: "#aaa", fontWeight: 800, marginLeft: "10px" }}>SYSTEM</p>
          <button className="sidebar-btn" onClick={() => setCreativeModal("settings")}>
             ⚙️ Settings
          </button>
          <button className="sidebar-btn" style={{ color: "#ff4d4d" }} onClick={() => {
              localStorage.removeItem("userType");
              localStorage.removeItem("username");
              localStorage.removeItem("avatarId");
              navigate("/");
            }}>
             🚪 Logout
          </button>
        </div>
      </div>

      <div className="dashboard-main">
        {/* TOPBAR */}
        <div className="dashboard-topbar">
           <div style={{ position: "relative" }}>
             <input
                type="text"
                placeholder="Search notes, subjects, lecturers..."
                className="dashboard-search"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowSuggestions(true);
                }}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
             />
             {showSuggestions && searchResults.length > 0 && (
                <div className="search-dropdown">
                  {searchResults.slice(0, 5).map((item, i) => (
                    <div
                      key={i}
                      className="search-item"
                      onClick={() => {
                        setSearchTerm(item.name || item.subject);
                        setShowSuggestions(false);
                      }}
                    >
                      🔍 {item.name || item.subject}
                      <div style={{ fontSize: "11px", color: "#888" }}>{item.type}</div>
                    </div>
                  ))}
                </div>
             )}
           </div>

           <div className="dashboard-icons">
              <select className="dashboard-search" style={{ width: "auto", height: "45px", padding: "0 14px", cursor: "pointer" }} value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort by">
                <option value="averageRating">Top rated</option>
                <option value="downloads">Most downloaded</option>
              </select>
              <div className="icon-btn" onClick={() => setCreativeModal("settings")}>
                ⚙️
              </div>
              <div 
                 className="icon-btn" 
                 style={{ 
                    background: avatarId ? "transparent" : "#6C5DD3", 
                    color: "white", 
                    overflow: "hidden", 
                    padding: avatarId ? 0 : undefined 
                 }} 
                 onClick={() => setCreativeModal("profile")}
              >
                {avatarId 
                   ? <img src={`${API}/api/file/${avatarId}`} alt="avatar" style={{width:"100%", height:"100%", objectFit:"cover"}} />
                   : (localStorage.getItem("username") ? localStorage.getItem("username").charAt(0).toUpperCase() : "👤")
                }
              </div>
           </div>
        </div>

        {/* CONTENT (Bento Cards) */}
        <div className="dashboard-content">
          {(searchTerm ? searchResults : files)
            .filter(f => f.type === active || (active === "Projects" && (f.type === "Ideas" || f.type === "Abstracts")))
            .sort((a, b) => (b[sortBy] || 0) - (a[sortBy] || 0))
            .map((file, index) => (
              <div key={index} className="file-card">
                 
                 <div className="file-icon" onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpenId(menuOpenId === file.id ? null : file.id);
                 }}>
                   {file.type === "Notes" ? "📘" : file.type === "PYQs" ? "📄" : "📁"}
                 </div>
                 
                 {/* Main Title: Show Subject for PYQs, Name for others */}
<div className="file-title">
  {file.type === "PYQs" ? file.subject : (file.name || file.subject)}
</div>

{/* Metadata: Show Term for PYQs, but Subject for Notes/Abstracts */}
<div className="file-meta">
  {file.type === "PYQs" ? (file.term || "General") : file.subject}
</div>

{/* Uploader info */}
<div className="file-meta" style={{ fontSize: "11px", marginTop: "4px" }}>
  by {file.uploadedBy}
</div>
                 
                 <div className="file-rating">
                    ⭐ {file.averageRating ? file.averageRating.toFixed(1) : "0.0"} · ⬇ {file.downloads || 0}
                 </div>

                 {/* UNIVERSAL 3-DOT MENU */}
                 <button className="card-menu-btn" onClick={(e) => { e.stopPropagation(); setMenuOpenId(menuOpenId === file.id ? null : file.id); }}>
                   ⋮
                 </button>

                 {menuOpenId === file.id && (
                    <div className="dropdown-menu">
                       <div onClick={(e) => {
                           e.stopPropagation();
                           if(file.type === "Ideas") {
                               setViewedIdea(file);
                               setCreativeModal("viewIdea");
                           } else if(file.fileId) {
                               window.open(`${API}/api/file/${file.id}`, "_blank");
                           }
                       }}>
                         👁 View
                       </div>

                       {(file.type === "Notes" || file.type === "PYQs") && (
                         <div onClick={async (e) => {
                            e.stopPropagation();
                            try {
                              const response = await fetch(`${API}/api/file/${file.id}?download=true`);
                              if (!response.ok) throw new Error();
                              const blob = await response.blob();
                              const url = window.URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.href = url;
                              link.download = (file.name || file.subject || "download") + ".pdf";
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              window.URL.revokeObjectURL(url);
                              setFiles(prev => prev.map(f => f.id === file.id ? { ...f, downloads: (f.downloads || 0) + 1 } : f));
                            } catch (err) { alert("Download failed"); }
                         }}>
                           ⬇ Download
                         </div>
                       )}
                       
                       <div onClick={(e) => { e.stopPropagation(); navigate(`/details/${file.id}`, { state: { file } }); }}>
                         📄 View Details
                       </div>
                    </div>
                 )}
              </div>
          ))}
        </div>
      </div>

      {/* FAB */}
      <div className="upload-fab" onClick={handleUploadClick}>+</div>

      {/* CREATIVE MODALS SET */}
      {/* 1. Settings Menu Modal */}
      {creativeModal === "settings" && (
         <div className="creative-modal-overlay" onClick={() => setCreativeModal(null)}>
            <div className="creative-modal-box" onClick={e => e.stopPropagation()}>
               <button className="creative-modal-close" onClick={() => setCreativeModal(null)}>✕</button>
               <h2 className="modal-title">Settings</h2>
               <div className="settings-menu-list">
                 <div className="settings-menu-item" onClick={toggleTheme}>
                   {isDarkMode ? "☀️ Switch to Light Mode" : "🌙 Switch to Dark Mode"}
                 </div>
                 <div className="settings-menu-item" onClick={() => setCreativeModal("updateUname")}>✏️ Change Username</div>
                 <div className="settings-menu-item" onClick={() => setCreativeModal("updateEmail")}>📧 Change Email</div>
                 <div className="settings-menu-item" onClick={() => setCreativeModal("updatePass")}>🔐 Change Password</div>
                 <div className="settings-menu-item" style={{ color: "#ff4d4d" }} onClick={openDeleteModal}>🗑 Delete My Docs</div>
               </div>
            </div>
         </div>
      )}

      {/* 2. Change Username Modal */}
      {creativeModal === "updateUname" && (
         <div className="creative-modal-overlay" onClick={() => setCreativeModal(null)}>
            <div className="creative-modal-box" onClick={e => e.stopPropagation()}>
               <button className="creative-modal-close" onClick={() => setCreativeModal(null)}>✕</button>
               <h2 className="modal-title">Edit Username</h2>
               <label className="modal-label">New Username</label>
               <input id="settingInput1" className="modal-input" placeholder="e.g. JohnDoe99" />
               <button className="modal-submit-btn" onClick={() => submitSettingChange("updateUname")}>Save Changes</button>
            </div>
         </div>
      )}

      {/* 3. Change Email Modal */}
      {creativeModal === "updateEmail" && (
         <div className="creative-modal-overlay" onClick={() => setCreativeModal(null)}>
            <div className="creative-modal-box" onClick={e => e.stopPropagation()}>
               <button className="creative-modal-close" onClick={() => setCreativeModal(null)}>✕</button>
               <h2 className="modal-title">Edit Email</h2>
               <label className="modal-label">New Email Address</label>
               <input id="settingInput1" type="email" className="modal-input" placeholder="name@domain.com" />
               <button className="modal-submit-btn" onClick={() => submitSettingChange("updateEmail")}>Save Changes</button>
            </div>
         </div>
      )}

      {/* 4. Change Password Modal */}
      {creativeModal === "updatePass" && (
         <div className="creative-modal-overlay" onClick={() => setCreativeModal(null)}>
            <div className="creative-modal-box" onClick={e => e.stopPropagation()}>
               <button className="creative-modal-close" onClick={() => setCreativeModal(null)}>✕</button>
               <h2 className="modal-title">Edit Password</h2>
               <label className="modal-label">New Password</label>
               <input id="settingInput1" type="password" className="modal-input" />
               <label className="modal-label" style={{ marginTop: "10px" }}>Confirm Password</label>
               <input id="settingInput2" type="password" className="modal-input" />
               <button className="modal-submit-btn" onClick={() => submitSettingChange("updatePass")}>Save Changes</button>
            </div>
         </div>
      )}

      {/* 5. Delete Docs Modal */}
      {creativeModal === "deleteDocs" && (
         <div className="creative-modal-overlay" onClick={() => setCreativeModal(null)}>
            <div className="creative-modal-box" onClick={e => e.stopPropagation()} style={{ width: "500px" }}>
               <button className="creative-modal-close" onClick={() => setCreativeModal(null)}>✕</button>
               <h2 className="modal-title">Manage Your Files</h2>
               <div className="doc-list-container">
                 {userDocs.length === 0 ? (
                   <div style={{ textAlign: "center", padding: "20px", color: "#888" }}>You have no files uploaded.</div>
                 ) : (
                   userDocs.map(doc => (
                     <div key={doc.id} className="delete-doc-entry">
                        <div style={{ fontWeight: 600, color: "#444" }}>📄 {doc.name || doc.subject}</div>
                        <button className="delete-doc-btn" onClick={() => deleteDocument(doc)}>Delete</button>
                     </div>
                   ))
                 )}
               </div>
            </div>
         </div>
      )}

      {/* 6. Profile Modal */}
      {creativeModal === "profile" && (
         <div className="creative-modal-overlay" onClick={() => setCreativeModal(null)}>
            <div className="creative-modal-box" onClick={e => e.stopPropagation()}>
               <button className="creative-modal-close" onClick={() => setCreativeModal(null)}>✕</button>
               <div className="profile-card-header">
                  <div className="profile-avatar" style={{ overflow: "hidden", cursor: avatarId ? "pointer" : "default" }}>
                     {avatarId ? (
                        <img 
                           src={`${API}/api/file/${avatarId}`} 
                           alt="avatar" 
                           onClick={handleRemoveAvatar}
                           style={{width: "100%", height: "100%", objectFit: "cover"}} 
                           title="Click to remove photo"
                        />
                     ) : (
                        localStorage.getItem("username") ? localStorage.getItem("username").charAt(0).toUpperCase() : "👤"
                     )}
                  </div>
                  <div className="profile-name">
                     {localStorage.getItem("username") || "Anonymous"}
                  </div>
                  <div className="profile-stat">
                     Contributions: {files.filter(f => f.uploadedBy === localStorage.getItem("username")).length} items
                  </div>
                  <button className="upload-photo-btn" onClick={() => avatarInputRef.current && avatarInputRef.current.click()}>
                     Upload Photo
                  </button>
                  <input 
                     type="file" 
                     accept="image/png, image/jpeg" 
                     style={{ display: "none" }} 
                     ref={avatarInputRef} 
                     onChange={handleAvatarUpload} 
                  />
                  <button className="sign-out-btn" style={{ width: "100%" }} onClick={() => {
                        localStorage.removeItem("userType");
                        localStorage.removeItem("username");
                        navigate("/");
                  }}>
                     Sign Out
                  </button>
               </div>
            </div>
         </div>
      )}

      {/* UPLOAD FILE MODAL (Standard behavior transformed to creative modal) */}
      {uploadOpen && (
         <div className="creative-modal-overlay" onClick={() => setUploadOpen(false)}>
            <div className="creative-modal-box" onClick={e => e.stopPropagation()}>
               <button className="creative-modal-close" onClick={() => setUploadOpen(false)}>✕</button>
               <h2 className="modal-title">Upload {active}</h2>

               {active === "Notes" && (
                 <>
                   <input className="modal-input" placeholder="Name" onChange={e=>setName(e.target.value)} />
                   <input className="modal-input" placeholder="Lecturer" onChange={e=>setLecturer(e.target.value)} />
                   <input className="modal-input" placeholder="Branch" onChange={e=>setBranch(e.target.value)} />
                   <input className="modal-input" placeholder="Subject" onChange={e=>setSubject(e.target.value)} />
                 </>
               )}
               {/* Find this section in your uploadOpen modal */}
{active === "PYQs" && (
  <>
    <input className="modal-input" placeholder="Subject" onChange={e=>setSubject(e.target.value)} />
    {/* Updated placeholder below */}
    <input 
      className="modal-input" 
      placeholder="Term (ex. MID-1, MID-2, SEM)" 
      onChange={e=>setTerm(e.target.value)} 
    />
    <input className="modal-input" placeholder="Batch" onChange={e=>setBatch(e.target.value)} />
  </>
)}
               {active === "Projects" && (
                 <>
                   <input className="modal-input" placeholder="Title" onChange={e=>setName(e.target.value)} />
                   <textarea className="modal-input" rows="3" placeholder="Description (Required for Ideas)" onChange={e=>setDescription(e.target.value)} />
                 </>
               )}
               
               <input className="modal-input" style={{ padding: "10px", background: "white" }} type="file" accept=".pdf" onChange={(e)=>setFile(e.target.files[0])} />

               <button className="modal-submit-btn" onClick={handleUpload}>Upload</button>
            </div>
         </div>
      )}

      {/* 7. Share Idea Modal */}
      {creativeModal === "shareIdea" && (
         <div className="creative-modal-overlay" onClick={() => setCreativeModal(null)}>
            <div className="creative-modal-box idea-modal-bg" onClick={e => e.stopPropagation()}>
               <div className="floating-icon icon-1">💻</div>
               <div className="floating-icon icon-2">🚀</div>
               <div className="floating-icon icon-3">⚙️</div>
               <div className="floating-icon icon-4">💡</div>
               <div className="floating-icon icon-5">📈</div>
               
               <button className="creative-modal-close" style={{background: 'rgba(255,255,255,0.1)', color: 'white'}} onClick={() => setCreativeModal(null)}>✕</button>
               <h2 className="modal-title" style={{color: 'white', zIndex: 1}}>Share your idea!!</h2>
               <label className="modal-label" style={{color: '#ddd', zIndex: 1}}>Elaborate on your idea</label>
               <textarea 
                  className="modal-input" 
                  rows="5" 
                  style={{ background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'rgba(255,255,255,0.2)', zIndex: 1, position: 'relative' }}
                  placeholder="What are you building? Explain the stack, the motivation, etc..." 
                  value={description}
                  onChange={e=>setDescription(e.target.value)} 
               />
               <button className="modal-submit-btn" style={{ background: '#6C5DD3', zIndex: 1 }} onClick={submitIdea}>OK</button>
            </div>
         </div>
      )}

      {/* 8. View Idea Modal */}
      {creativeModal === "viewIdea" && viewedIdea && (
         <div className="creative-modal-overlay" onClick={() => setCreativeModal(null)}>
            <div className="creative-modal-box idea-modal-bg" onClick={e => e.stopPropagation()}>
               <div className="floating-icon icon-1">💻</div>
               <div className="floating-icon icon-2">🚀</div>
               <div className="floating-icon icon-3">⚙️</div>
               <div className="floating-icon icon-4">💡</div>
               <div className="floating-icon icon-5">📈</div>
               
               <button className="creative-modal-close" style={{background: 'rgba(255,255,255,0.1)', color: 'white'}} onClick={() => setCreativeModal(null)}>✕</button>
               <h2 className="modal-title" style={{color: 'white', zIndex: 1}}>{viewedIdea.name || "Project Idea"}</h2>
               <div style={{color: '#ddd', zIndex: 1, marginTop: "15px", marginBottom: "30px", lineHeight: "1.6", whiteSpace: "pre-wrap", textAlign: "left", flex: 1, overflowY: "auto", maxHeight: "300px"}}>
                 {viewedIdea.description}
               </div>
               <button className="modal-submit-btn" style={{ background: '#6C5DD3', zIndex: 1, marginTop: "auto" }} onClick={() => setCreativeModal(null)}>Close</button>
            </div>
         </div>
      )}

    </div> 
  );
}

export default Dashboard;