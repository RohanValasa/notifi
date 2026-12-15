package com.notifi.dto;

public class SignUpRequest {

    private String uname;
    private String email;
    private String branch;
    private String rollNo;
    private String batch;
    private String password;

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
}