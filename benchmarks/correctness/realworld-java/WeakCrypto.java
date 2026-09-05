// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Random;

public class WeakCrypto {
    public byte[] checkCredential(String candidate) throws NoSuchAlgorithmException {
        MessageDigest md = MessageDigest.getInstance("MD5");
        return md.digest(candidate.getBytes());
    }

    public byte[] fileDigest(byte[] data) throws NoSuchAlgorithmException {
        MessageDigest sha1 = MessageDigest.getInstance("SHA-1");
        return sha1.digest(data);
    }

    public String legacyToken() {
        Random rnd = new Random();
        return "tok-" + rnd.nextInt(1000000);
    }

    public int rollDice() {
        return new Random().nextInt(6) + 1;
    }

    public long sessionSeq() {
        return new Random().nextLong();
    }
}
