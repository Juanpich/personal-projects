package org.tienda.apicampo.domain.exceptions;

public class InvalidTokenException extends RuntimeException {
    public InvalidTokenException() { super("El link es inválido o ya venció"); }
}
