package com.devpulse.common.exception;

public class EmailAlreadyVerifiedException extends RuntimeException {
    public EmailAlreadyVerifiedException() {
        super("Email déjà vérifié");
    }
}
