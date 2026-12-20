package com.devpulse.common.exception;

public class ExpiredVerificationTokenException extends RuntimeException {
    public ExpiredVerificationTokenException() {
        super("Token expired");
    }
}
