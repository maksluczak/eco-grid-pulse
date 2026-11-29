package io.github.maksluczak.backend.exception;

public class ChargingWindowNotFoundException extends RuntimeException {

    public ChargingWindowNotFoundException(int durationHours) {
        super("No free " + durationHours + " hour window at this charger in the next 48 hours.");
    }
}
