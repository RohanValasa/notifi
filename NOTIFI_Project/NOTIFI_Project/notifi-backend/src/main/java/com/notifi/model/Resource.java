package com.notifi.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.*;

@Document(collection = "resources")
public class Resource {

    @Id
    private String id;

    private String fileId;

    private String name;
    private String lecturer;
    private String branch;
    private String subject;

    private String type;
    private String uploadedBy;

    // 🔥 PYQs
    private String term;
    private String batch;

    // 🔥 PROJECT IDEAS
    private String description;
    private List<String> imageIds;
    private String contentType;
    // 🔥 RATING
    private List<Integer> ratings;
    private double averageRating;
    private List<String> feedbacks;
    private List<Review> reviews = new ArrayList<>();
    private int downloads;

    public Resource(){}

    public String getId(){ return id; }

    public String getFileId(){ return fileId; }
    public void setFileId(String fileId){ this.fileId = fileId; }

    public String getName(){ return name; }
    public void setName(String name){ this.name = name; }

    public String getLecturer(){ return lecturer; }
    public void setLecturer(String lecturer){ this.lecturer = lecturer; }

    public String getBranch(){ return branch; }
    public void setBranch(String branch){ this.branch = branch; }

    public String getSubject(){ return subject; }
    public void setSubject(String subject){ this.subject = subject; }

    public String getType(){ return type; }
    public void setType(String type){ this.type = type; }

    public String getUploadedBy(){ return uploadedBy; }
    public void setUploadedBy(String uploadedBy){ this.uploadedBy = uploadedBy; }

    public String getTerm(){ return term; }
    public void setTerm(String term){ this.term = term; }

    public String getBatch(){ return batch; }
    public void setBatch(String batch){ this.batch = batch; }

    public String getDescription(){ return description; }
    public void setDescription(String description){ this.description = description; }

    public List<String> getImageIds(){ return imageIds; }
    public void setImageIds(List<String> imageIds){ this.imageIds = imageIds; }

    public List<Integer> getRatings(){ return ratings; }
    public void setRatings(List<Integer> ratings){ this.ratings = ratings; }

    public double getAverageRating(){ return averageRating; }
    public void setAverageRating(double averageRating){ this.averageRating = averageRating; }

    public List<String> getFeedbacks(){ return feedbacks; }
    public void setFeedbacks(List<String> feedbacks){ this.feedbacks = feedbacks; }

    public String getContentType(){ return contentType; }
    public void setContentType(String contentType){ this.contentType = contentType; }

    public int getDownloads() { return downloads; }
    public void setDownloads(int downloads) { this.downloads = downloads; }

    public List<Review> getReviews() { return reviews; }
    public void setReviews(List<Review> reviews) { this.reviews = reviews; }
}