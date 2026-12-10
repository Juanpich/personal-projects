package org.tienda.apicampo.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.tienda.apicampo.domain.entities.Lote;

import java.time.LocalDate;
import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class LoteDto {
    private Long id;
    private String name;
    private String description;
    private LocalDate creationDate;
    private Integer cantAnimals;
    private String createdBy;
    private String lastModifiedBy;
    private LocalDateTime lastModifiedAt;

    public LoteDto(Lote lote) {
        this.id= lote.getIdLote();
        this.name = lote.getName();
        this.description = lote.getDescription();
        this.creationDate = lote.getCreationDate();
        this.cantAnimals = null;
        this.createdBy = lote.getCreatedBy();
        this.lastModifiedBy = lote.getLastModifiedBy();
        this.lastModifiedAt = lote.getLastModifiedAt();
    }
    public LoteDto(Lote lote, Integer cantAnimals) {
        this.id = lote.getIdLote();
        this.name = lote.getName();
        this.description = lote.getDescription();
        this.creationDate = lote.getCreationDate();
        this.cantAnimals = cantAnimals;
        this.createdBy = lote.getCreatedBy();
        this.lastModifiedBy = lote.getLastModifiedBy();
        this.lastModifiedAt = lote.getLastModifiedAt();
    }


}
