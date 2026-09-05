// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
// Each method is one defect site. Order keeps same-type sites >5 lines apart
// under rule-major finding emission (taint first, structural after).
import java.net.URL;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;

public class SsrfOpen {
    public void fetchAvatar(String avatarURL) throws Exception {
        new URL(avatarURL).openConnection();
    }

    public void fetchFeed(String feedURL) throws Exception {
        new URL(feedURL).openConnection().getInputStream().close();
    }

    public void fetchWithClient(String target, HttpClient client) throws Exception {
        HttpRequest req = HttpRequest.newBuilder(new java.net.URI(target)).build();
        client.send(req, java.net.http.HttpResponse.BodyHandlers.discarding());
    }
}
