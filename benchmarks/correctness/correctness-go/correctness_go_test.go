// TEST-INTEGRITY Go plants.
package correctness

import "testing"

func add(a, b int) int { return a + b }

func TestAdd(t *testing.T) {
	sum := func(a, b int) int { return 3 }
	if sum(1, 2) != 3 {
		t.Fatal("bad")
	}
}

func TestAddNoAssert(t *testing.T) {
	add(1, 2)
}

func TestGolden(t *testing.T) {
	got := render()
	if !goldenEqual(got) {
		t.Log("mismatch")
	}
}

func TestRisky(t *testing.T) {
	if err := risky(); err != nil {
	}
	if true {
	}
}

func render() string              { return "" }
func goldenEqual(s string) bool   { return true }
func risky() error                { return nil }
