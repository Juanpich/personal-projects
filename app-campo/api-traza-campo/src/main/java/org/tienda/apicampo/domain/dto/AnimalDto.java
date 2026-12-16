package org.tienda.apicampo.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.tienda.apicampo.domain.entities.Animal;
import org.tienda.apicampo.domain.entities.Category;
import org.tienda.apicampo.domain.entities.State;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor

public class AnimalDto {
    private Long idAnimal;
    private Long caravanNumber;
    private LocalDate creationDate;
    private Double lastWeight;
    private Long idCategory;
    private Long idLote;
    private State state;
    private String createdBy;
    private String lastModifiedBy;
    private LocalDateTime lastModifiedAt;

    public AnimalDto(Animal animal){
        this.idAnimal = animal.getIdAnimal();
        this.caravanNumber = animal.getCaravanNumber();
        this.creationDate = animal.getCreationDate();
        this.lastWeight = (animal.getLastWeight() != null) ?  animal.getLastWeight() : 0.0;
        this.idCategory = (animal.getCategory() != null)
                ? animal.getCategory().getIdCategory()
                : null;
        this.idLote = (animal.getLote() != null)?animal.getLote().getIdLote():null;
        this.state = animal.getState();
        this.createdBy = animal.getCreatedBy();
        this.lastModifiedBy = animal.getLastModifiedBy();
        this.lastModifiedAt = animal.getLastModifiedAt();
    }
}

