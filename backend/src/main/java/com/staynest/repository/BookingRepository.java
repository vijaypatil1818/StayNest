package com.staynest.repository;

import com.staynest.entity.Booking;
import com.staynest.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByTenantId(Long tenantId);
    List<Booking> findByTenantEmail(String email);
    List<Booking> findByPgId(Long pgId);
    List<Booking> findByPgIdIn(List<Long> pgIds);
    List<Booking> findByRoomId(Long roomId);
    List<Booking> findByStatus(BookingStatus status);
}
