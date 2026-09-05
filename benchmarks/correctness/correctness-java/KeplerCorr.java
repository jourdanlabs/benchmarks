// KEPLER Java plants — each marked block is an intended finding.
public class KeplerCorr {
    void save() throws Exception {}
    void use(int v) {}
    void reset() {}

    void check(int[] items, double score) {
        try {
            save();
        } catch (Exception e) {
        }
        for (int i = 0; i <= items.length; i++) {
            use(items[i]);
        }
        if (score == Double.NaN) {
            reset();
        }
        use(0);
        return;
        reset();
    }
}
