package com.notifi.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String uname;
    private String email;
    private String branch;
    private String rollNo;
    private String batch;
    private String password;
    
    private String avatarId;

    public User(){}

    public User(String uname, String email, String branch,
                String rollNo, String batch, String password){
        this.uname = uname;
        this.email = email;
        this.branch = branch;
        this.rollNo = rollNo;
        this.batch = batch;
        this.password = password;
    }

    public String getId(){ return id; }

    public String getUname(){ return uname; }
    public void setUname(String uname){ this.uname = uname; }

    public String getEmail(){ return email; }
    public void setEmail(String email){ this.email = email; }

    public String getBranch(){ return branch; }
    public void setBranch(String branch){ this.branch = branch; }

    public String getRollNo(){ return rollNo; }
    public void setRollNo(String rollNo){ this.rollNo = rollNo; }

    public String getBatch(){ return batch; }
    public void setBatch(String batch){ this.batch = batch; }

    public String getPassword(){ return password; }
    public void setPassword(String password){ this.password = password; }

    public String getAvatarId() { return avatarId; }
    public void setAvatarId(String avatarId) { this.avatarId = avatarId; }
}