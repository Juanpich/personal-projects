package org.tienda.apicampo.domain.exceptions;

public class NonExistentGroupObservationException extends RuntimeException {
    public NonExistentGroupObservationException(Long message) {
        super("The Group Observation does not exist whit id: " + message);
    }
}
