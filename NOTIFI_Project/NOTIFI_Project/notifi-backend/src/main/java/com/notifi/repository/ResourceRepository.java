package com.notifi.repository;

import com.notifi.model.Resource;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;


public interface ResourceRepository extends MongoRepository<Resource,String>{
    List<Resource> findByUploadedBy(String uploadedBy);
}