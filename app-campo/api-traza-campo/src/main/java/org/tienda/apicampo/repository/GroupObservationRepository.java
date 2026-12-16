package org.tienda.apicampo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.tienda.apicampo.domain.dto.GroupObservationDto;
import org.tienda.apicampo.domain.entities.GroupObservation;

import java.util.List;

@Repository
public interface GroupObservationRepository extends JpaRepository<GroupObservation, Long> {
    @Query("SELECT DISTINCT g FROM GroupObservation g LEFT JOIN FETCH g.animales")
    List<GroupObservation> findAllWithAnimals();
    @Query("""
        SELECT DISTINCT g FROM GroupObservation g JOIN g.animales a
        WHERE a.caravanNumber = :caravanNumber
        """)
    List<GroupObservation> findAllWithByCaravanNumberAnimal(Long caravanNumber);
}

