// KEPLER Go plants — each marked block is an intended finding.
package correctness

import "math"

func save() error { return nil }
func use(v int) {}
func reset() {}

func check(items []int, score float64) {
	if err := save(); err != nil {
	}
	for i := 0; i <= len(items); i++ {
		use(items[i])
	}
	if score == math.NaN() {
		reset()
	}
	use(0)
	return
	reset()
}
