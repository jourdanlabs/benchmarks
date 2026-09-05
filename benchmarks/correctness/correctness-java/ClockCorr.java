// CLOCK-ASSUMPTION Java plants.
import java.time.Instant;
import java.time.LocalDate;

public class ClockCorr {
    void checkAccess(Instant expiry) {
        if (Instant.now().isAfter(expiry)) {
            deny();
        }
    }

    boolean promoActive() {
        return Instant.now().isAfter(LocalDate.of(2025, 1, 1).atStartOfDay().toInstant(java.time.ZoneOffset.UTC));
    }

    void waitReady() throws Exception {
        Thread.sleep(500);
        assertReady();
    }

    void deny() {}
    void assertReady() {}
}
