package org.tienda.apicampo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.tienda.apicampo.domain.dto.AnimalDto;
import org.tienda.apicampo.domain.entities.Animal;
import org.tienda.apicampo.domain.entities.State;

import java.util.List;

@Repository
public interface AnimalRepository extends JpaRepository<Animal, Long> {
    @Query("""
    SELECT new org.tienda.apicampo.domain.dto.AnimalDto(a)
    FROM Animal a
    LEFT JOIN a.category c
    LEFT JOIN a.lote l
    WHERE (:category IS NULL OR c.name LIKE CONCAT('%', :category, '%'))
      AND (:lote IS NULL OR l.name = :lote)
      AND (:state IS NULL OR a.state = :state)
    """)
    List<AnimalDto> findAllByCategoryAndLoteAndState(
            String category,
            String lote,
            State state
    );
    Animal getAnimalByCaravanNumber(Long caravanNumber);

    boolean existsByCategory_IdCategory(Long id);

    boolean existsByLote_IdLote(Long id);

    @Query(
            """
            SELECT count(*)
            FROM Animal a JOIN a.lote l
            where l.idLote = :id
            GROUP BY a.lote
            """
    )
    Integer cantAnimalPerLote(Long id);
}
