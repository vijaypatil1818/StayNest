package com.staynest.repository;

import com.staynest.entity.PgProperty;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PgPropertyRepository extends JpaRepository<PgProperty, Long> {
    List<PgProperty> findByOwnerId(Long ownerId);
    List<PgProperty> findByCityIgnoreCase(String city);
}
