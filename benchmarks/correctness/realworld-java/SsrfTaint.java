// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
// Taint-flow SSRF sites (kept separate: findings emit rule-major, so mixing
// taint and structural same-type sites in one file cross-claims neighbors).
import java.net.Socket;

public class SsrfTaint {
    public void dialBackend(String addr, int port) throws Exception {
        new Socket(addr, port).close();
    }

    public void probePort(String host) throws Exception {
        new Socket(host, 443).close();
    }
}
