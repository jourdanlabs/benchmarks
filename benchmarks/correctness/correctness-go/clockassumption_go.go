// CLOCK-ASSUMPTION Go plants.
package correctness

import "time"

func checkAccess(expiry time.Time) {
	if time.Now().After(expiry) {
		deny()
	}
}

func promoActive() bool {
	return time.Now().After(time.Date(2025, time.January, 1, 0, 0, 0, 0, time.UTC))
}

func waitReady() {
	time.Sleep(500 * time.Millisecond)
	assertReady()
}

func deny()          {}
func assertReady()   {}
