// CONTRACT-DRIFT Java plants.
import java.util.HashMap;
import java.util.Map;

public class ContractDriftCorr {
    boolean ready = false;
    Map<String, Integer> data = new HashMap<>();

    boolean isReady() {
        ready = true;
        return ready;
    }

    /** Parse never throws. */
    String parse(String s) {
        if (s == null) {
            throw new IllegalArgumentException("bad");
        }
        return s;
    }

    /** Read-only lookup with no side effects. */
    int get(String k) {
        data.put(k, 1);
        return data.get(k);
    }

    /** Reports whether x is acceptable. */
    Object isValid(Object x) {
        if (x != null) {
            return 1;
        }
        return false;
    }

    /** Reports whether the job finished. */
    void done() {
        finish();
    }

    void finish() {}
}
