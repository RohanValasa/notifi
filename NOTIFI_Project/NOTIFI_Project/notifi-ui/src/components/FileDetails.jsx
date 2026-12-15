import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { API } from "../api";
import "../Home.css";

function FileDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  // state is lost on refresh / shared link, so fall back to the id in the URL
  const file = location.state?.file || { id };
  
  const isDarkMode = localStorage.getItem("theme") === "dark";
  
  const [reviews, setReviews] = useState([]);
  const [fileData, setFileData] = useState(file || {});
  const [isReviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);

  const currentUser = localStorage.getItem("username");
  const isLoggedIn = localStorage.getItem("userType") === "user" && !!currentUser;

  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Fetch the freshest data from the DB to preserve real ratings and feedbacks!
    if (fileData && fileData.id) {
       axios.get(`${API}/api/resources`)
         .then(res => {
            const freshestFile = res.data.find(f => f.id === fileData.id);
            if (freshestFile) {
               setFileData(freshestFile);
               let allReviews = [];
               
               if (freshestFile.reviews && freshestFile.reviews.length > 0) {
                 allReviews = freshestFile.reviews.map(r => ({
                   id: r.id,
                   user: r.username,
                   rating: r.rating,
                   feedback: r.feedback
                 }));
               } else if (freshestFile.feedbacks && freshestFile.feedbacks.length > 0) {
                 allReviews = freshestFile.feedbacks.map((fb, idx) => ({
                   id: "old_" + idx,
                   user: "Anonymous Viewer", 
                   rating: freshestFile.ratings && freshestFile.ratings[idx] ? freshestFile.ratings[idx] : 5,
                   feedback: fb
                 }));
               }

               setReviews(allReviews.reverse());
            }
         })
         .catch(() => setReviews([]));
    }
  }, [fileData.id]);

  const fetchFreshestReviews = async () => {
      const res = await axios.get(`${API}/api/resources`);
      const updatedFile = res.data.find(f => f.id === fileData.id);
      if (updatedFile) {
          setFileData(updatedFile);
          let allReviews = [];
          if (updatedFile.reviews && updatedFile.reviews.length > 0) {
              allReviews = updatedFile.reviews.map(r => ({
                  id: r.id,
                  user: r.username,
                  rating: r.rating,
                  feedback: r.feedback
              }));
          } else if (updatedFile.feedbacks && updatedFile.feedbacks.length > 0) {
              allReviews = updatedFile.feedbacks.map((fb, idx) => ({
                  id: "old_" + idx,
                  user: "Anonymous Viewer",
                  rating: updatedFile.ratings && updatedFile.ratings[idx] ? updatedFile.ratings[idx] : 5,
                  feedback: fb
              }));
          }
          setReviews(allReviews.reverse());
      }
  };

  const submitReview = async () => {
    if (selectedRating === 0) {
       alert("Please select a rating.");
       return;
    }
    
    try {
      let res;
      if (editingReviewId) {
          res = await axios.put(`${API}/api/rate/${fileData.id}`, null, {
              params: { rating: selectedRating, feedback: reviewText, username: currentUser }
          });
      } else {
          res = await axios.post(`${API}/api/rate/${fileData.id}`, null, {
              params: { rating: selectedRating, feedback: reviewText, username: currentUser }
          });
      }
      
      if (!String(res.data).includes("successfully")) { alert(res.data); return; }
      await fetchFreshestReviews();
      setReviewModalOpen(false);
      
    } catch(err) {
      alert(err.response?.data || "Failed to submit review");
    }
  };

  const deleteReview = async () => {
      try {
          await axios.delete(`${API}/api/rate/${fileData.id}`, {
              params: { username: currentUser }
          });
          await fetchFreshestReviews();
          setOpenMenuId(null);
      } catch(err) {
          alert("Failed to delete review");
      }
  };

  if (!fileData) {
    return <div className="details-container"><h2>File not found. Go back.</h2></div>;
  }

  const fileIcon = fileData.type === "Notes" ? "📘" : fileData.type === "PYQs" ? "📄" : "📁";

  return (
    <div className={`details-container ${isDarkMode ? "dark-theme" : ""}`}>
      
      <div className="details-hero">
        <button className="back-btn" onClick={() => navigate(-1)}>←</button>
        <div className="hero-icon-block">
          {fileIcon}
        </div>
        <div className="hero-info">
           <div className="file-rating" style={{ display: "inline-block", marginBottom: "10px" }}>
             ⭐ {fileData.averageRating ? fileData.averageRating.toFixed(1) : "0.0"} Average Rating · ⬇ {fileData.downloads || 0} downloads
           </div>
           <h1>{fileData.name || fileData.subject}</h1>
           <p>Type: {fileData.type}</p>
           <p>Subject: {fileData.subject}</p>
           <p>Uploaded by: <b>{fileData.uploadedBy}</b></p>
           {fileData.lecturer && <p>Lecturer: {fileData.lecturer}</p>}
           {fileData.branch && <p>Branch: {fileData.branch}</p>}
           {fileData.term && <p>Term: {fileData.term} {fileData.batch && `· Batch ${fileData.batch}`}</p>}
           {fileData.description && <p style={{ whiteSpace: "pre-wrap" }}>{fileData.description}</p>}
           {fileData.fileId && (
             <button className="leave-review-btn" style={{ marginTop: "12px" }} onClick={() => window.open(`${API}/api/file/${fileData.id}`, "_blank")}>
               👁 Open file
             </button>
           )}
        </div>
      </div>

      <div className="review-section">
        <div className="review-header">
           Reviews
           {!isLoggedIn && (
               <button className="leave-review-btn" onClick={() => navigate("/signin")}>Sign in to review</button>
           )}
           {isLoggedIn && !reviews.some(r => r.user === currentUser) && (
               <button className="leave-review-btn" onClick={() => {
                   setEditingReviewId(null);
                   setSelectedRating(0);
                   setHoveredRating(0);
                   setReviewText("");
                   setReviewModalOpen(true);
               }}>
                  Leave a Review
               </button>
           )}
        </div>

        {reviews.map(r => (
          <div key={r.id} className="review-card" style={{ position: "relative" }}>
            {r.user === currentUser && (
                <div className="review-menu-container" style={{ position: "absolute", right: "20px", top: "20px" }}>
                    <button 
                        onClick={() => setOpenMenuId(openMenuId === r.id ? null : r.id)}
                        style={{ background: "transparent", border: "none", fontSize: "20px", cursor: "pointer", color: isDarkMode ? "#ccc" : "#555" }}
                    >
                        ⋮
                    </button>
                    {openMenuId === r.id && (
                        <div className="review-dropdown-menu" style={{
                            position: "absolute", top: "30px", right: "0", background: isDarkMode ? "#333" : "#fff",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.1)", borderRadius: "8px", overflow: "hidden", zIndex: 10
                        }}>
                            <button onClick={() => {
                                setEditingReviewId(r.id);
                                setSelectedRating(r.rating);
                                setHoveredRating(0);
                                setReviewText(r.feedback);
                                setReviewModalOpen(true);
                                setOpenMenuId(null);
                            }} style={{ display: "block", width: "100%", padding: "10px 20px", border: "none", background: "transparent", cursor: "pointer", textAlign: "left", color: isDarkMode ? "#fff" : "#000" }}>
                                Update
                            </button>
                            <button onClick={deleteReview} style={{ display: "block", width: "100%", padding: "10px 20px", border: "none", background: "transparent", cursor: "pointer", textAlign: "left", color: "red" }}>
                                Delete
                            </button>
                        </div>
                    )}
                </div>
            )}
            <div className="review-user-row">
              <div className="review-avatar">
                {r.user.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                 <div className="review-user-name">{r.user}</div>
                 <div className="review-stars">
                   {"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}
                 </div>
              </div>
            </div>
            <div className="review-text">
              {r.feedback}
            </div>
          </div>
        ))}
        {reviews.length === 0 && <p style={{color: "#888"}}>No reviews yet. Be the first!</p>}
      </div>

      {/* Dribbble Style Product Review Modal */}
      {isReviewModalOpen && (
         <div className="creative-modal-overlay" onClick={() => setReviewModalOpen(false)}>
            <div className="creative-modal-box" onClick={e => e.stopPropagation()} style={{ width: "450px" }}>
               <button className="creative-modal-close" onClick={() => setReviewModalOpen(false)}>✕</button>
               
               <h2 className="modal-title" style={{ fontSize: "20px", marginBottom: "5px", textAlign: "left" }}>Overall rating</h2>
               <div style={{ display: "flex", gap: "5px", marginBottom: "5px" }}>
                 {[1,2,3,4,5].map(star => (
                   <span
                     key={star}
                     className={`star-interactive ${star <= (hoveredRating || selectedRating) ? 'active' : ''}`}
                     onMouseEnter={() => setHoveredRating(star)}
                     onMouseLeave={() => setHoveredRating(0)}
                     onClick={() => setSelectedRating(star)}
                   >
                     ★
                   </span>
                 ))}
               </div>
               <p style={{ fontSize: "12px", color: "#888", marginBottom: "20px" }}>Click to rate</p>

               <label className="modal-label" style={{ marginLeft: "0" }}>Review text</label>
               <textarea 
                  className="modal-input" 
                  rows="4" 
                  placeholder="Example: Easy to use and highly informative."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  style={{ resize: "none" }}
               />

               <button className="modal-submit-btn" onClick={submitReview} style={{ marginTop: "25px" }}>
                  Submit review
               </button>
            </div>
         </div>
      )}

    </div>
  );
}

export default FileDetails;
