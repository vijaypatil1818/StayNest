package com.staynest.repository;

import com.staynest.entity.Room;
import com.staynest.entity.RoomStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByPgId(Long pgId);
    List<Room> findByPgIdAndStatus(Long pgId, RoomStatus status);
    List<Room> findByStatus(RoomStatus status);
    boolean existsByPgIdAndRoomNumber(Long pgId, String roomNumber);
}
