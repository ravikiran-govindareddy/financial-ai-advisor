package com.ravifintech.financialai.repository;

import com.ravifintech.financialai.domain.UploadRecord;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UploadRecordRepository extends MongoRepository<UploadRecord, String> {

    List<UploadRecord> findByUserIdOrderByUploadedAtDesc(String userId);
}
