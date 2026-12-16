package org.tienda.apicampo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.tienda.apicampo.domain.dto.AnimalDto;
import org.tienda.apicampo.domain.dto.GroupObservationDto;
import org.tienda.apicampo.service.GroupObservationService;

@RequestMapping("/groupObservation")
@RestController
public class GroupObservationController {
    private final GroupObservationService service;
    public GroupObservationController(GroupObservationService service) {
        this.service = service;
    }

    @GetMapping("")
    public ResponseEntity<?> getAllGroupObservation() {
        return ResponseEntity.ok(this.service.getAllGroupObservation());
    }
    @GetMapping("/{id}")
    public ResponseEntity<?> getGroupObservationById(@PathVariable("id") Long id) {
        return ResponseEntity.status(HttpStatus.OK).body(this.service.getGroupObservationById(id));
    }

    @GetMapping("/animal/{caravan_number}")
    public ResponseEntity<?> getGroupObservationByAnimalId(@PathVariable("caravan_number") Long caravanNumber) {
        return ResponseEntity.status(HttpStatus.OK).body(this.service.getGroupObservationByAnimalCaravanNumber(caravanNumber));
    }

    @PostMapping("")
    public ResponseEntity<?> createGroupObservation(@RequestBody GroupObservationDto groupDto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(this.service.createGroupObservation(groupDto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateGroupObservation(@PathVariable long id, @RequestBody GroupObservationDto groupDto) {
        groupDto.setIdGroupObservation(id);
        return ResponseEntity.ok(this.service.updateGroupObservation(groupDto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteGroupObservation(@PathVariable Long id) {
        this.service.deleteGroupObservation(id);
        return ResponseEntity.status(HttpStatus.OK).body("DELETED");
    }

    @PutMapping("{id}/associate/caravan/{nro_caravan}")
    public ResponseEntity<?> associateAnimalObservation(@PathVariable Long nro_caravan, @PathVariable Long id) {
        this.service.associateAnimalObservation( id, nro_caravan);
        return ResponseEntity.status(HttpStatus.OK).body("ASSOCIATED");
    }
    @PutMapping("{id}/disassociate/caravan/{nro_caravan}")
    public ResponseEntity<?> disassociateAnimalObservation(@PathVariable Long nro_caravan, @PathVariable Long id) {
        this.service.disassociateAnimalObservation( id, nro_caravan);
        return ResponseEntity.status(HttpStatus.OK).body("DISASSOCIATED");
    }

}
