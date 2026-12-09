package org.tienda.apicampo.domain.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class Category extends AuditableEntity{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idCategory;

    @Column(nullable = false)
    private String name;

    private LocalDate creationDate;

    @PrePersist
    protected void onCreate() { this.creationDate = LocalDate.now(); }

}
