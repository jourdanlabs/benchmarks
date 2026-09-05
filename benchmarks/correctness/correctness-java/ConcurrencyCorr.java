// CONCURRENCY Java plants.
import java.util.HashMap;
import java.util.Map;

public class ConcurrencyCorr {
    static Map<String, Integer> cache = new HashMap<>();
    static int total = 0;

    int get(String key) {
        if (!cache.containsKey(key)) {
            cache.put(key, load(key));
        }
        return cache.get(key);
    }

    void add(int n) {
        total += n;
    }

    int load(String key) { return 0; }
}
