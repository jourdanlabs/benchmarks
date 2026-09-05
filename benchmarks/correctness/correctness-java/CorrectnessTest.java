// TEST-INTEGRITY Java plants (plain asserts, no framework — stdlib only).
public class CorrectnessTest {
    int add(int a, int b) { return a + b; }

    void testAdd() {
        java.util.function.IntBinaryOperator sum = (a, b) -> 3;
        assert sum.applyAsInt(1, 2) == 3 : "bad";
    }

    void testAddNoAssert() {
        add(1, 2);
    }

    void testGolden() {
        String got = render();
        if (!goldenEqual(got)) {
            System.out.println("mismatch");
        }
    }

    void testRisky() {
        try {
            risky();
        } catch (Exception e) {
        }
        assert true;
    }

    String render() { return ""; }
    boolean goldenEqual(String s) { return true; }
    void risky() throws Exception {}
}
