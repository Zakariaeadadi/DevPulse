package com.devpulse.common.exception;

public class ExpiredPasswordResetTokenException extends RuntimeException {
    public ExpiredPasswordResetTokenException() {
        super("Password reset token expired");
    }
}
