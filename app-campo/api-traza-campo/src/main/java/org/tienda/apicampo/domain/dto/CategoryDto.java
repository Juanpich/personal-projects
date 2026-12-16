package org.tienda.apicampo.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.tienda.apicampo.domain.entities.Category;

import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class CategoryDto {
    private Long idCategory;
    private String name;
    private String createdBy;
    private String lastModifiedBy;
    private LocalDateTime lastModifiedAt;

    public CategoryDto(Category category) {
        this.idCategory = category.getIdCategory();
        this.name = category.getName();
        this.createdBy = category.getCreatedBy();
        this.lastModifiedBy = category.getLastModifiedBy();
        this.lastModifiedAt = category.getLastModifiedAt();
    }
}
