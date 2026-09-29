package com.staynest.repository;

import com.staynest.entity.Booking;
import com.staynest.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("SELECT b FROM Booking b WHERE b.tenant.id = :tenantId")
    List<Booking> findByTenantId(@Param("tenantId") Long tenantId);

    @Query("SELECT b FROM Booking b WHERE b.pg.id = :pgId")
    List<Booking> findByPgId(@Param("pgId") Long pgId);

    @Query("SELECT b FROM Booking b WHERE b.room.id = :roomId")
    List<Booking> findByRoomId(@Param("roomId") Long roomId);

    List<Booking> findByStatus(BookingStatus status);

    @Query("SELECT b FROM Booking b WHERE b.tenant.id = :tenantId AND b.status = :status")
    List<Booking> findByTenantIdAndStatus(@Param("tenantId") Long tenantId, @Param("status") BookingStatus status);

    @Query("SELECT b FROM Booking b WHERE b.pg.id = :pgId AND b.status = :status")
    List<Booking> findByPgIdAndStatus(@Param("pgId") Long pgId, @Param("status") BookingStatus status);

    @Query("SELECT b FROM Booking b WHERE b.room.id = :roomId AND b.status = :status")
    List<Booking> findByRoomIdAndStatus(@Param("roomId") Long roomId, @Param("status") BookingStatus status);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.pg.id = :pgId")
    long countByPgId(@Param("pgId") Long pgId);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.room.id = :roomId")
    long countByRoomId(@Param("roomId") Long roomId);

    long countByStatus(BookingStatus status);
}
