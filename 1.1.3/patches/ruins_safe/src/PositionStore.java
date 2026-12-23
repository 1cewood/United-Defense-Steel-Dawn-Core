package atomicstryker.ruins.common;

import java.io.*;
import java.nio.charset.*;
import java.nio.file.*;
import java.util.*;
import java.util.zip.CRC32;
import static java.nio.file.StandardCopyOption.*;

// The seven original columns remain readable by the legacy mod. Only comments are new.
final class PositionStore {
    private static final String HEADER = "# RuinsPositions v2";
    private static final String END = "# END count=";
    private final Path primary, temp, backup;
    private boolean trustedPrimary;

    PositionStore(Path dir) {
        primary = dir.resolve("RuinsPositionsFile.txt");
        temp = dir.resolve("RuinsPositionsFile.txt_writing");
        backup = dir.resolve("RuinsPositionsFile.txt.bak");
    }

    private static void update(CRC32 crc, String row) {
        crc.update(row.getBytes(StandardCharsets.UTF_8));
        crc.update('\n');
    }

    private static String footer(int n, CRC32 crc) {
        return END + n + " crc32=" + Long.toHexString(crc.getValue());
    }

    private static List<RuinData> parse(Path file, boolean temporary, Charset charset) throws IOException {
        List<RuinData> rows = new ArrayList<>();
        CRC32 crc = new CRC32();
        boolean versioned = false, complete = false;
        try (BufferedReader reader = Files.newBufferedReader(file, charset)) {
            String raw;
            while ((raw = reader.readLine()) != null) {
                String line = raw.trim();
                if (line.startsWith("\ufeff")) line = line.substring(1);
                if (line.isEmpty()) continue;
                if (line.startsWith("#")) {
                    if (line.startsWith("# RuinsPositions v")) {
                        if (!line.equals(HEADER) || versioned || !rows.isEmpty()) throw new IOException("invalid header");
                        versioned = true;
                    } else if (line.startsWith(END)) {
                        if (!versioned || complete || !line.equals(footer(rows.size(),crc))) throw new IOException("bad footer");
                        complete = true;
                    }
                    continue;
                }
                if (complete) throw new IOException("unexpected trailing record");
                RuinData r = new RuinData(line);
                if (r.xMin < -30000000 || r.zMin < -30000000 || r.xMax > 30000000 || r.zMax > 30000000)
                    throw new IOException("invalid horizontal coordinates");
                if (versioned) update(crc, line);
                rows.add(r);
            }
        }
        if ((versioned || temporary) && !complete) throw new IOException("incomplete write");
        return rows;
    }

    private List<RuinData> read(Path file) throws IOException {
        try {
            return parse(file, file.equals(temp), StandardCharsets.UTF_8);
        } catch (MalformedInputException ex) {
            // Legacy files were written using the local Java default charset.
            if (Charset.defaultCharset().equals(StandardCharsets.UTF_8)) throw ex;
            return parse(file, file.equals(temp), Charset.defaultCharset());
        }
    }

    List<RuinData> load() throws IOException {
        Files.createDirectories(primary.getParent());
        if (Files.notExists(primary) && Files.notExists(temp) && Files.notExists(backup)) return List.of();
        IOException failure = new IOException("No valid Ruins position file at " + primary);
        for (Path path : List.of(primary,temp,backup)) {
            if (Files.notExists(path)) continue;
            List<RuinData> rows;
            try {
                rows = read(path);
                if (rows.isEmpty() && (!path.equals(primary) || !Files.notExists(temp) || !Files.notExists(backup)))
                    throw new IOException("empty file with recovery data");
            } catch (IOException | IllegalArgumentException | IndexOutOfBoundsException ex) {
                failure.addSuppressed(new IOException(path.toString(),ex));
                continue;
            }
            if (!path.equals(primary)) {
                System.err.println("[Ruins] Recovering " + primary + " from " + path + ", records=" + rows.size());
                if (path.equals(temp)) install();
                else write(rows.toArray(RuinData[]::new));
            }
            trustedPrimary = !rows.isEmpty();
            return rows;
        }
        throw failure;
    }

    private void install() throws IOException {
        try {
            Files.move(temp,primary,ATOMIC_MOVE,REPLACE_EXISTING);
        } catch (AtomicMoveNotSupportedException unsupported) {
            Files.move(temp,primary,REPLACE_EXISTING);
        }
    }

    void write(RuinData[] rows) throws IOException {
        CRC32 crc = new CRC32();
        try (FileOutputStream file = new FileOutputStream(temp.toFile());
             BufferedWriter out = new BufferedWriter(new OutputStreamWriter(file, StandardCharsets.UTF_8))) {
            out.write(HEADER + "\n# xMin yMin zMin xMax yMax zMax templateName\n");
            for (RuinData r : rows) {
                String line = r.toString();
                update(crc,line);
                out.write(line);
                out.newLine();
            }
            out.write(footer(rows.length,crc));
            out.newLine();
            out.flush();
            file.getFD().sync();
        }
        if (trustedPrimary) Files.copy(primary,backup,REPLACE_EXISTING);
        install();
        trustedPrimary = true;
    }
}
