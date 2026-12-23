package atomicstryker.ruins.common;
import java.nio.file.*;
import java.util.*;

// Isolate serialization, checksum, fsync and backup on a private copy only.
public class StoreCost {
    public static void main(String[] args) throws Exception {
        Path qa = Path.of(".work/ruins_safe");
        Path dir = Files.createTempDirectory(qa, "cost-");
        Files.copy(qa.resolve("after.txt"),dir.resolve("RuinsPositionsFile.txt"));
        PositionStore store = new PositionStore(dir);
        var rows = store.load();
        if (rows.size()!=12022) throw new AssertionError(rows.size());
        double[] times = new double[9];
        for(int i=-3;i<times.length;i++) {
            int x = -30000 + 32*i;
            rows.add(new RuinData(x,x+8,65,75,10000,10008,"probe.tml"));
            RuinData[] snapshot = rows.toArray(RuinData[]::new);
            long start=System.nanoTime();
            store.write(snapshot);
            double ms=(System.nanoTime()-start)/1e6;
            System.out.printf(Locale.ROOT,"rows=%d writeMs=%.4f%n",snapshot.length,ms);
            if (i>=0) times[i]=ms;
        }
        Arrays.sort(times);
        if (new PositionStore(dir).load().size()!=rows.size()) throw new AssertionError();
        System.out.println("medianMs="+times[4]);
    }
}
