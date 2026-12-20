
package com.devpulse.common.exception;

public class EmailNotVerifiedException extends RuntimeException {

    public EmailNotVerifiedException() {
        super("Veuillez vérifier votre adresse email avant de vous connecter.");
    }
}
