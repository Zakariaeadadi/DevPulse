package com.devpulse.url;

import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.Arrays;


@Component
public class UrlValidator {

    public boolean isValid(String url) {

        try {
            if (url == null || url.isBlank()) {
                return false;
            }
            URI uri = URI.create(url);

            if (!"http".equalsIgnoreCase(uri.getScheme()) &&
                    !"https".equalsIgnoreCase(uri.getScheme())) {
                return false;
            }

            if (uri.getHost() == null || uri.getHost().isEmpty()) {
                return false;
            }

            if (!isSafeHost(uri.getHost())) {
                return false;
            }

            return true;
        } catch (IllegalArgumentException | UnknownHostException e) {
            return false;
        }
    }

    private boolean isSafeAddress(InetAddress address) {

        return !address.isLoopbackAddress() &&
                !address.isSiteLocalAddress() &&
                !address.isLinkLocalAddress() &&
                !address.isAnyLocalAddress();
    }

    private boolean isSafeHost(String host) throws UnknownHostException {
        InetAddress[] addresses = InetAddress.getAllByName(host);

        return Arrays.stream(addresses)
                .allMatch(this::isSafeAddress);
    }
}