package com.contabilidad.billing.service;

import io.minio.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Slf4j
@Service
public class MinioService {

    private final MinioClient minioClient;
    private final boolean minioEnabled;

    @Value("${minio.bucket:facturas}")
    private String bucket;

    @Value("${storage.local-path:./storage/facturas}")
    private String localPath;

    public MinioService(
            @Value("${minio.enabled:false}") boolean minioEnabled,
            @Autowired(required = false) MinioClient minioClient) {
        this.minioEnabled = minioEnabled && minioClient != null;
        this.minioClient = minioClient;
    }

    public String uploadFile(MultipartFile file) throws Exception {
        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        if (minioEnabled) {
            try {
                return uploadToMinio(file.getInputStream(), file.getSize(), file.getContentType(), fileName);
            } catch (Exception e) {
                log.warn("MinIO no disponible, usando almacenamiento local: {}", e.getMessage());
            }
        }
        return saveLocally(file.getBytes(), fileName);
    }

    public InputStream downloadFile(String fileName) throws Exception {
        if (fileName.startsWith("local:")) {
            Path path = Paths.get(localPath, fileName.substring(6));
            return Files.newInputStream(path);
        }
        if (minioEnabled && minioClient != null) {
            try {
                return minioClient.getObject(
                        GetObjectArgs.builder().bucket(bucket).object(fileName).build());
            } catch (Exception e) {
                log.warn("MinIO no disponible para descarga, intentando local: {}", e.getMessage());
            }
        }
        Path path = Paths.get(localPath, fileName);
        if (Files.exists(path)) {
            return Files.newInputStream(path);
        }
        throw new RuntimeException("Archivo no encontrado: " + fileName);
    }

    public String uploadFileFromBytes(byte[] data, String fileName) throws Exception {
        String objectName = UUID.randomUUID() + "_" + fileName;
        if (minioEnabled) {
            try {
                return uploadToMinio(new ByteArrayInputStream(data), data.length, "application/pdf", objectName);
            } catch (Exception e) {
                log.warn("MinIO no disponible, usando almacenamiento local: {}", e.getMessage());
            }
        }
        return saveLocally(data, objectName);
    }

    private String uploadToMinio(InputStream stream, long size, String contentType, String objectName)
            throws Exception {
        boolean found = minioClient.bucketExists(BucketExistsArgs.builder().bucket(bucket).build());
        if (!found) {
            minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucket).build());
        }
        minioClient.putObject(
                PutObjectArgs.builder()
                        .bucket(bucket)
                        .object(objectName)
                        .stream(stream, size, -1)
                        .contentType(contentType)
                        .build());
        return objectName;
    }

    private String saveLocally(byte[] data, String fileName) throws Exception {
        Path dir = Paths.get(localPath);
        Files.createDirectories(dir);
        Path filePath = dir.resolve(fileName);
        Files.write(filePath, data);
        return "local:" + fileName;
    }
}
