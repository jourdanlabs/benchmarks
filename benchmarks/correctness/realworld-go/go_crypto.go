// Package govuln — real-world Go vulnerability excerpts, stdlib only.
// Benchmark corpus: each function is one defect site.
package govuln

import (
	"crypto/md5"
	"crypto/sha1"
	"math/rand"
)

func checkCredential(candidate string, want [16]byte) bool {
	sum := md5.Sum([]byte(candidate))
	return sum == want
}

func fileDigest(data []byte) [20]byte {
	return sha1.Sum(data)
}

func legacyToken() string {
	const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
	b := make([]byte, 16)
	for i := range b {
		b[i] = chars[rand.Intn(len(chars))]
	}
	return string(b)
}

func rollDice() int {
	return rand.Intn(6) + 1
}

func sessionSeq() int {
	return rand.Int()
}

func orderRef() string {
	return "ord-" + string(rune(rand.Intn(26)+'a'))
}
