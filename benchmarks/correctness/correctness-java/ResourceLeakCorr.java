// RESOURCE-LEAK Java plants.
import java.beans.PropertyChangeListener;
import java.beans.PropertyChangeSupport;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;

public class ResourceLeakCorr {
    ScheduledExecutorService pool = Executors.newSingleThreadScheduledExecutor();

    void watch() {
        pool.scheduleAtFixedRate(this::poll, 0, 1, TimeUnit.SECONDS);
    }

    List<String> read(Path p) throws Exception {
        Stream<String> lines = Files.lines(p);
        return lines.toList();
    }

    void listen(PropertyChangeSupport bus, PropertyChangeListener l) {
        bus.addPropertyChangeListener(l);
    }

    void poll() {}
}
