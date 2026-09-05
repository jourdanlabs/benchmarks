// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
// javax.servlet is unavailable offline, so redirects go through a minimal
// local interface with the real call shape (documented in RECIPE-JAVA.md).
public class OpenRedirect {
    interface Redirector {
        void sendRedirect(String location) throws Exception;
    }

    public void goLogin(String next, Redirector response) throws Exception {
        response.sendRedirect(next);
    }

    public void goLegacy(String dest, Redirector response) throws Exception {
        response.sendRedirect(dest);
    }

    public void goShortLink(String target, Redirector response) throws Exception {
        response.sendRedirect("/go?u=" + target);
    }
}
