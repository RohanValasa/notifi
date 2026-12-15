


package com.notifi.controller;

import com.notifi.model.Resource;
import com.notifi.model.User;
import com.notifi.model.Review;
import com.notifi.repository.ResourceRepository;
import com.notifi.service.GridFSService;
import com.notifi.service.UserService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;

import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins="*")
public class UploadController {

    private final GridFSService gridFSService;
    private final ResourceRepository resourceRepository;
    private final UserService userService;
    public UploadController(GridFSService gridFSService,
                        ResourceRepository resourceRepository,
                        UserService userService){
    this.gridFSService = gridFSService;
    this.resourceRepository = resourceRepository;
    this.userService = userService;
}

    //  UPLOAD
    @PostMapping("/upload")
    public String upload(
            @RequestParam(value="file", required=false) MultipartFile file,
            @RequestParam("type") String type,
            @RequestParam("uploadedBy") String uploadedBy,

            @RequestParam(value="name",        required=false) String name,
            @RequestParam(value="lecturer",    required=false) String lecturer,
            @RequestParam(value="branch",      required=false) String branch,
            @RequestParam(value="subject",     required=false) String subject,
            @RequestParam(value="term",        required=false) String term,
            @RequestParam(value="batch",       required=false) String batch,
            @RequestParam(value="description", required=false) String description
    ){

        //  VALIDATE TYPE
        List<String> validTypes = List.of("Notes","PYQs","Abstracts","Ideas");

        if(!validTypes.contains(type)){
            return "Invalid resource type";
        }

        try{

            Resource resource = new Resource();

            resource.setType(type);
            resource.setUploadedBy(uploadedBy);

            //  INITIALIZE RATING LISTS
            resource.setRatings(new ArrayList<>());
            resource.setFeedbacks(new ArrayList<>());

            //  NOTES
            if(type.equals("Notes")){

                if(file == null || file.isEmpty()){
                    return "File is required for Notes";
                }

                String fileId = gridFSService.uploadFile(file);
                resource.setFileId(fileId);
                resource.setName(name);
                resource.setLecturer(lecturer);
                resource.setBranch(branch);
                resource.setSubject(subject);

                //  STORE CONTENT TYPE
                resource.setContentType(
                    file.getContentType() != null
                        ? file.getContentType()
                        : "application/octet-stream"
                );
            }

            //  PYQs
            if(type.equals("PYQs")){

                if(file == null || file.isEmpty()){
                    return "File is required for PYQs";
                }

                String fileId = gridFSService.uploadFile(file);
                resource.setFileId(fileId);
                resource.setSubject(subject);
                resource.setTerm(term);
                resource.setBatch(batch);

                //  STORE CONTENT TYPE
                resource.setContentType(
                    file.getContentType() != null
                        ? file.getContentType()
                        : "application/octet-stream"
                );
            }

            //  PROJECT ABSTRACTS
            if(type.equals("Abstracts")){

                if(file == null || file.isEmpty()){
                    return "File is required for Abstracts";
                }

                String fileId = gridFSService.uploadFile(file);
                resource.setFileId(fileId);
                resource.setName(name);
                resource.setSubject(subject);

                //  STORE CONTENT TYPE
                resource.setContentType(
                    file.getContentType() != null
                        ? file.getContentType()
                        : "application/octet-stream"
                );
            }

            //  PROJECT IDEAS (no file needed)
            if(type.equals("Ideas")){
                resource.setName(name);
                resource.setDescription(description);
            }

            resourceRepository.save(resource);

            return "Upload successful";

        } catch(Exception e){
            e.printStackTrace();
            return "Upload failed: " + e.getMessage();
        }
    }

    //  GET ALL RESOURCES
    @GetMapping("/resources")
    public List<Resource> getAllResources(){
        return resourceRepository.findAll();
    }

    @GetMapping("/file/{id}")
public ResponseEntity<byte[]> getFile(
        @PathVariable String id,
        @RequestParam(value = "download", defaultValue = "false") boolean download
) {
    try {
        // 1. Try to find the Resource by the ID passed in the URL
        Optional<Resource> optional = resourceRepository.findById(id);
        
        byte[] data;
        String filename = "document.pdf";
        String contentType = "application/pdf";

        if (optional.isPresent()) {
            Resource r = optional.get();
            // Use the fileId stored in the resource to fetch from GridFS
            data = gridFSService.getFile(r.getFileId());
            
            if (r.getName() != null && !r.getName().isEmpty()) {
                filename = r.getName().endsWith(".pdf") ? r.getName() : r.getName() + ".pdf";
            }
            
            if (download) {
                r.setDownloads(r.getDownloads() + 1);
                resourceRepository.save(r);
            }
            // Determine content type
            if (download) {
                contentType = (r.getContentType() != null) ? r.getContentType() : "application/octet-stream";
            } else {
                contentType = "application/pdf"; // Force PDF for the browser viewer
            }
        } else {
            // Fallback: If no resource found, assume the ID is a direct GridFS File ID
            data = gridFSService.getFile(id);
            String stored = gridFSService.getContentType(id);
            if (stored != null) contentType = stored;
        }

        String disposition = download
                ? "attachment; filename=\"" + filename + "\""
                : "inline; filename=\"" + filename + "\"";

        return ResponseEntity.ok()
                .header("Content-Type", contentType)
                .header("Content-Disposition", disposition)
                .header("Content-Length", String.valueOf(data.length)) // CRITICAL: Tells browser the size
                .body(data);

    } catch (Exception e) {
        return ResponseEntity.notFound().build();
    }
}

    //  RATE & FEEDBACK (ADD)
    @PostMapping("/rate/{id}")
    public String rateResource(
            @PathVariable String id,
            @RequestParam int rating,
            @RequestParam String feedback,
            @RequestParam String username
    ){
        if(rating < 1 || rating > 5) return "Rating must be between 1 and 5";

        Optional<Resource> optional = resourceRepository.findById(id);
        if(optional.isEmpty()) return "Resource not found";

        Resource resource = optional.get();
        if(resource.getReviews() == null) resource.setReviews(new ArrayList<>());
        
        // Check if user already reviewed
        boolean alreadyReviewed = resource.getReviews().stream()
                .anyMatch(r -> r.getUsername().equals(username));
        if (alreadyReviewed) return "User has already reviewed";

        Review review = new Review(username, rating, feedback);
        resource.getReviews().add(review);
        recalculateAverageRating(resource);
        resourceRepository.save(resource);
        return "Rating saved successfully";
    }

    //  UPDATE REVIEW
    @PutMapping("/rate/{id}")
    public String updateReview(
            @PathVariable String id,
            @RequestParam int rating,
            @RequestParam String feedback,
            @RequestParam String username
    ){
        if(rating < 1 || rating > 5) return "Rating must be between 1 and 5";
        Optional<Resource> optional = resourceRepository.findById(id);
        if(optional.isEmpty()) return "Resource not found";

        Resource resource = optional.get();
        if(resource.getReviews() == null) return "No reviews found";

        Optional<Review> existingReviewOpt = resource.getReviews().stream()
                .filter(r -> r.getUsername().equals(username))
                .findFirst();

        if (existingReviewOpt.isPresent()) {
            Review existingReview = existingReviewOpt.get();
            existingReview.setRating(rating);
            existingReview.setFeedback(feedback);
            existingReview.setCreatedAt(java.time.LocalDateTime.now());
            recalculateAverageRating(resource);
            resourceRepository.save(resource);
            return "Rating updated successfully";
        }
        return "Review not found for this user";
    }

    //  DELETE REVIEW
    @DeleteMapping("/rate/{id}")
    public String deleteReview(
            @PathVariable String id,
            @RequestParam String username
    ){
        Optional<Resource> optional = resourceRepository.findById(id);
        if(optional.isEmpty()) return "Resource not found";

        Resource resource = optional.get();
        if(resource.getReviews() == null) return "No reviews found";

        boolean removed = resource.getReviews().removeIf(r -> r.getUsername().equals(username));
        if (removed) {
            recalculateAverageRating(resource);
            resourceRepository.save(resource);
            return "Review deleted successfully";
        }
        return "Review not found for this user";
    }

    private void recalculateAverageRating(Resource resource) {
        if (resource.getReviews() == null || resource.getReviews().isEmpty()) {
            resource.setAverageRating(0.0);
            return;
        }
        double avg = resource.getReviews().stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
        resource.setAverageRating(avg);
    }

    //  CHANGE USERNAME
@PutMapping("/user/update-username")
public String updateUsername(
        @RequestParam String oldUname,
        @RequestParam String newUname
){
    String result = userService.updateUsername(oldUname, newUname);
    if(!result.equals("Username updated")) return result;

    //  UPDATE IN RESOURCES ALSO
    for(Resource r : resourceRepository.findByUploadedBy(oldUname)){
        r.setUploadedBy(newUname);
        resourceRepository.save(r);
    }

    return "Username updated";
}


//  CHANGE EMAIL
@PutMapping("/user/update-email")
public String updateEmail(
        @RequestParam String uname,
        @RequestParam String email
){
    return userService.updateEmail(uname, email);
}


//  CHANGE PASSWORD
@PutMapping("/user/update-password")
public String updatePassword(
        @RequestParam String uname,
        @RequestParam String password
){
    return userService.updatePassword(uname, password);
}


//  DELETE DOCS
@DeleteMapping("/user/delete-docs/{uname}")
public String deleteDocs(@PathVariable String uname){

    for(Resource r : resourceRepository.findByUploadedBy(uname)){
        deleteWithFile(r);
    }

    return "All docs deleted";
}
//  DELETE SINGLE DOCUMENT
@DeleteMapping("/user/delete-doc/{id}")
public ResponseEntity<String> deleteSingleDoc(
        @PathVariable String id,
        @RequestParam String username
){

    Optional<Resource> resource = resourceRepository.findById(id);

    if(resource.isEmpty()){
        return ResponseEntity.status(404).body("Document not found");
    }
    // shortcut: trusts the username the client sends; add JWT auth to make ownership checks real
    if(!username.equals(resource.get().getUploadedBy())){
        return ResponseEntity.status(403).body("You can only delete your own uploads");
    }

    deleteWithFile(resource.get());

    return ResponseEntity.ok("Deleted successfully");
}

private void deleteWithFile(Resource r){
    if(r.getFileId() != null){
        try { gridFSService.deleteFile(r.getFileId()); } catch(Exception ignored) {} // file may already be gone
    }
    resourceRepository.delete(r);
}

//  UPLOAD AVATAR
@PostMapping("/user/upload-avatar")
public String uploadAvatar(
        @RequestParam("file") MultipartFile file,
        @RequestParam("uname") String uname
) {
    try {
        if(file.isEmpty()) return "File is required";
        String fileId = gridFSService.uploadFile(file);
        userService.updateAvatarId(uname, fileId);
        return fileId; // Return ID so frontend can immediately render
    } catch(Exception e) {
        return "Upload failed";
    }
}

//  REMOVE AVATAR
@DeleteMapping("/user/remove-avatar/{uname}")
public String removeAvatar(@PathVariable String uname) {
    try {
        User user = userService.getUserByUname(uname);
        if (user != null && user.getAvatarId() != null) {
            gridFSService.deleteFile(user.getAvatarId());
            userService.updateAvatarId(uname, null);
            return "Avatar removed";
        }
        return "Avatar not found";
    } catch (Exception e) {
        return "Remove failed";
    }
}

//  GET USER INFO
@GetMapping("/user/{uname}")
public User getUserInfo(@PathVariable String uname) {
    User user = userService.getUserByUname(uname);
    if(user != null) {
        user.setPassword(null); // Never leak the password hash back
    }
    return user;
}

}