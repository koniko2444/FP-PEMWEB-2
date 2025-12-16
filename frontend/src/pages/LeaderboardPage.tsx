import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  createLeaderboardEntry,
  deleteLeaderboardEntry,
  listLeaderboard,
  updateLeaderboardEntry,
  type LeaderboardEntry,
} from "../services/api";

interface LeaderboardPageProps {
  goHome: () => void;
  playerName?: string;
  gameId?: string;
}

export default function LeaderboardPage({
  goHome,
  playerName,
  gameId: initialGameId,
}: LeaderboardPageProps) {
  const [gameId, setGameId] = useState(initialGameId || "");
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // form create
  const [score, setScore] = useState<number>(0);
  const [difficulty, setDifficulty] = useState("");
  const [timeTaken, setTimeTaken] = useState<number | undefined>(undefined);

  // form edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPlayerName, setEditPlayerName] = useState("");
  const [editScore] = useState<number | undefined>(undefined);

  const handleLoad = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      if (!gameId) {
        throw new Error("Game ID belum tersedia. Silakan mainkan game atau masukkan game ID.");
      }
      const res = await listLeaderboard(gameId);
      setEntries(res.data);
    } catch (err: any) {
      setError(err?.message || "Gagal memuat leaderboard");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!gameId || !playerName) {
      setError("game_id dan player_name wajib diisi");
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await createLeaderboardEntry(
        {
          game_id: gameId,
          player_name: playerName,
          score: Number(score) || 0,
          difficulty: difficulty || undefined,
          time_taken: timeTaken ?? undefined,
        }
      );
      setSuccess("Berhasil menambahkan leaderboard");
      setScore(0);
      setDifficulty("");
      setTimeTaken(undefined);
      await handleLoad();
    } catch (err: any) {
      setError(err?.message || "Gagal menambahkan leaderboard");
    }
  };

  const startEdit = (entry: LeaderboardEntry) => {
    setEditingId(entry.id);
    setEditPlayerName(entry.player_name ?? "");
  };

  const handleUpdate = async () => {
    if (!editingId) return;
    setError(null);
    setSuccess(null);
    try {
      await updateLeaderboardEntry(editingId, {
        player_name: editPlayerName || undefined,
      });
      setSuccess("Berhasil memperbarui entry");
      setEditingId(null);
      await handleLoad();
    } catch (err: any) {
      setError(err?.message || "Gagal memperbarui entry");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus entry ini?")) return;
    setError(null);
    setSuccess(null);
    try {
      await deleteLeaderboardEntry(id);
      setSuccess("Berhasil menghapus entry");
      await handleLoad();
    } catch (err: any) {
      setError(err?.message || "Gagal menghapus entry");
    }
  };

  useEffect(() => {
    if (initialGameId) {
      void handleLoad();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialGameId]);

  return (
    <div
      style={{
        width: "100vw",
        minHeight: "100vh",
        background: "#0f172a",
        color: "white",
        padding: 20,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>Leaderboard Admin</h2>
        <button
          onClick={goHome}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "none",
            background: "#22c55e",
            color: "white",
            cursor: "pointer",
          }}
        >
          Kembali ke Home
        </button>
      </div>

      <div
        style={{
          marginTop: 16,
          background: "#1e293b",
          padding: 16,
          borderRadius: 8,
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: 12,
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontWeight: 600, color: "white" }}>Game ID</label>
          <input
            value={gameId}
            onChange={(e) => setGameId(e.target.value)}
            placeholder="Diisi otomatis setelah main. Bisa tempel manual jika perlu."
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid #334155",
              background: "#0f172a",
              color: "white",
              minWidth: 260,
            }}
          />
        </div>
        <button
          onClick={handleLoad}
          style={{
            padding: "8px 12px",
            borderRadius: 6,
            border: "none",
            background: "#3b82f6",
            color: "white",
            cursor: "pointer",
            opacity: gameId ? 1 : 0.6,
          }}
          disabled={loading || !gameId}
        >
          {loading ? "Loading..." : "Refresh Leaderboard"}
        </button>
      </div>

      {/* Alerts */}
      <div style={{ marginTop: 12 }}>
        {error && (
          <div
            style={{
              padding: "10px 12px",
              background: "#b91c1c",
              borderRadius: 8,
              marginBottom: 8,
            }}
          >
            {error}
          </div>
        )}
        {success && (
          <div
            style={{
              padding: "10px 12px",
              background: "#15803d",
              borderRadius: 8,
              marginBottom: 8,
            }}
          >
            {success}
          </div>
        )}
      </div>

      {/* Create form (opsional, biasanya score dibuat otomatis saat game selesai) */}
      <div
        style={{
          marginTop: 16,
          padding: 16,
          background: "#1e293b",
          borderRadius: 8,
          display: "grid",
          gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
          gap: 10,
          alignItems: "center",
        }}
      >
        <input
          value={playerName || ""}
          readOnly
          placeholder="player_name"
          style={{
            ...inputStyle,
            background: "#111827",
            opacity: 0.8,
          }}
        />
        <input
          type="number"
          value={score}
          onChange={(e) => setScore(Number(e.target.value))}
          placeholder="score"
          style={inputStyle}
        />
        <input
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          placeholder="difficulty (opsional)"
          style={inputStyle}
        />
        <input
          type="number"
          value={timeTaken ?? ""}
          onChange={(e) => setTimeTaken(e.target.value === "" ? undefined : Number(e.target.value))}
          placeholder="time_taken (opsional)"
          style={inputStyle}
        />
        <button
          onClick={handleCreate}
          style={{
            padding: "10px",
            borderRadius: 8,
            border: "none",
            background: "#22c55e",
            color: "white",
            cursor: "pointer",
            fontWeight: 700,
          }}
          disabled={loading}
        >
          Tambah
        </button>
      </div>

      {/* List */}
      <div style={{ marginTop: 20, background: "#1e293b", borderRadius: 8, overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", color: "white" }}>
          <thead>
            <tr style={{ background: "#334155" }}>
              <th style={thTd}>Player</th>
              <th style={thTd}>Score</th>
              <th style={thTd}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td style={thTd} colSpan={6}>
                  {loading ? "Loading..." : "Belum ada data"}
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr key={entry.id} style={{ borderBottom: "1px solid #334155" }}>
                  <td style={thTd}>{entry.player_name ?? "-"}</td>
                  <td style={thTd}>{entry.score}</td>
                  <td style={thTd}>
                    {editingId === entry.id ? (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          onClick={handleUpdate}
                          style={actionBtn("#22c55e")}
                          disabled={loading}
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          style={actionBtn("#f97316")}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          onClick={() => startEdit(entry)}
                          style={actionBtn("#3b82f6")}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(entry.id)}
                          style={actionBtn("#ef4444")}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit bar: hanya ubah username */}
      {editingId && (
        <div
          style={{
            marginTop: 16,
            padding: 16,
            background: "#1e293b",
            borderRadius: 8,
            display: "flex",
            gap: 10,
            alignItems: "center",
          }}
        >
          <input
            value={editPlayerName}
            onChange={(e) => setEditPlayerName(e.target.value)}
            placeholder="player_name"
            style={inputStyle}
          />
        </div>
      )}
    </div>
  );
}

const inputStyle: CSSProperties = {
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid #334155",
  background: "#0f172a",
  color: "white",
};

const thTd: CSSProperties = {
  padding: "10px",
  textAlign: "left",
};

const actionBtn = (bg: string): CSSProperties => ({
  padding: "6px 10px",
  borderRadius: 6,
  border: "none",
  background: bg,
  color: "white",
  cursor: "pointer",
  fontWeight: 700,
});

