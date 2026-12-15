package com.notifi.service;

import com.mongodb.client.gridfs.GridFSBucket;
import com.mongodb.client.gridfs.GridFSBuckets;
import com.mongodb.client.gridfs.model.GridFSFile;
import com.mongodb.client.gridfs.GridFSDownloadStream;

import org.bson.types.ObjectId;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.mongodb.client.MongoDatabase;

import com.mongodb.client.gridfs.model.GridFSUploadOptions;
import org.bson.Document;
import java.io.IOException;

@Service
public class GridFSService {

    private final GridFSBucket gridFSBucket;

    public GridFSService(MongoDatabase mongoDatabase) {
        this.gridFSBucket = GridFSBuckets.create(mongoDatabase);
    }

    //  UPLOAD FILE
    public String uploadFile(MultipartFile file) throws IOException {

        String type = file.getContentType() != null ? file.getContentType() : "application/octet-stream";
        GridFSUploadOptions options = new GridFSUploadOptions()
                .metadata(new Document("contentType", type));
        ObjectId fileId;
        try (var in = file.getInputStream()) {
            fileId = gridFSBucket.uploadFromStream(file.getOriginalFilename(), in, options);
        }

        return fileId.toHexString();
    }

    //  DOWNLOAD FILE
    public byte[] getFile(String id) throws IOException {

    ObjectId objectId = new ObjectId(id);

    try (GridFSDownloadStream stream = gridFSBucket.openDownloadStream(objectId)) {
        return stream.readAllBytes();
    }
}

    //  CONTENT TYPE saved at upload (null for files uploaded before this was stored)
    public String getContentType(String id) {
        GridFSFile f = gridFSBucket.find(new Document("_id", new ObjectId(id))).first();
        if (f == null || f.getMetadata() == null) return null;
        return f.getMetadata().getString("contentType");
    }

    //  DELETE FILE
    public void deleteFile(String id) {
        ObjectId objectId = new ObjectId(id);
        gridFSBucket.delete(objectId);
    }
}