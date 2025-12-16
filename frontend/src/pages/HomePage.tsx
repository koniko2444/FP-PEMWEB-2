import { useState, useEffect } from "react";
import { getAllPublicGames } from "../services/api";
import { soundManager } from "../soundConfig";

interface HomePageProps {
  playerName?: string;
  setPlayerName?: (name: string) => void;
  startGame: (gameId?: string) => void;
  goLeaderboard?: () => void;
}

export default function HomePage({ playerName = "", setPlayerName, startGame, goLeaderboard }: HomePageProps) {
  const [games, setGames] = useState<Array<{ id: string; name: string; thumbnail_image: string }>>([]);
  const [loadingGames, setLoadingGames] = useState(true);
  const [loadingAudio, setLoadingAudio] = useState(true);
  const [selectedGameId, setSelectedGameId] = useState<string | undefined>(undefined);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminGameId, setAdminGameId] = useState("");

  useEffect(() => {
    let isMounted = true;
    
    const fetchGames = async () => {
      try {
        const result = await getAllPublicGames("counting-dots");
        if (isMounted && result && result.data) {
          setGames(result.data);
          // Auto-select game pertama jika ada
          if (result.data.length > 0) {
            setSelectedGameId(result.data[0].id);
          }
        }
      } catch {
        // Silent fail - akan menggunakan default game
        if (isMounted) {
          setGames([]);
        }
      } finally {
        if (isMounted) {
          setLoadingGames(false);
        }
      }
    };

    const loadAll = async () => {
      await Promise.all([
        fetchGames(),
        soundManager.preloadAll().finally(() => {
          if (isMounted) setLoadingAudio(false);
        }),
      ]);
    };

    loadAll();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const handleStartGame = () => {
    soundManager.playClick();
    if (selectedGameId) {
      startGame(selectedGameId);
    } else {
      // Jika tidak ada game yang dipilih, start tanpa gameId (akan menggunakan default)
      startGame();
    }
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 16,
        background: "#0f172a",
        color: "white",
        padding: 20,
      }}
    >
      <h1 style={{ fontSize: 32, margin: 0 }}>Counting Dots Game</h1>
      
      {/* Admin/Player Toggle */}
      <div style={{ display: "flex", gap: 12 }}>
        <button
          onClick={() => setIsAdminMode(false)}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "none",
            background: !isAdminMode ? "#3b82f6" : "#475569",
            color: "white",
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          Player Mode
        </button>
        <button
          onClick={() => setIsAdminMode(true)}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "none",
            background: isAdminMode ? "#ef4444" : "#475569",
            color: "white",
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          Admin Mode
        </button>
      </div>

      {loadingGames || loadingAudio ? (
        <div>Loading assets...</div>
      ) : isAdminMode ? (
        // ===== ADMIN MODE =====
        <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center", width: "100%", maxWidth: 400 }}>
          <div style={{ fontSize: 18, fontWeight: 600, color: "#ef4444" }}>Admin - Leaderboard Management</div>
          
          <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
            <label style={{ fontSize: 14, fontWeight: 600 }}>Game ID:</label>
            <input
              type="text"
              value={adminGameId}
              onChange={(e) => setAdminGameId(e.target.value)}
              placeholder="Masukkan Game ID"
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                border: "1px solid #475569",
                background: "#1e293b",
                color: "white",
                fontSize: 14,
              }}
            />
          </div>

          <button
            onClick={() => {
              if (adminGameId.trim()) {
                // Set gameId via startGame callback (which sets gameId in App state)
                startGame(adminGameId);
                // Then navigate to leaderboard
                setTimeout(() => goLeaderboard?.(), 50);
              }
            }}
            disabled={!adminGameId.trim()}
            style={{
              padding: "10px 24px",
              borderRadius: 8,
              border: "none",
              background: adminGameId.trim() ? "#ef4444" : "#666",
              color: "white",
              cursor: adminGameId.trim() ? "pointer" : "not-allowed",
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            View Leaderboard
          </button>
        </div>
      ) : (
        // ===== PLAYER MODE =====
        <>
          {/* Player Name Input */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center", width: "100%", maxWidth: 300 }}>
            <label style={{ fontSize: 14, fontWeight: 600 }}>Nama Pemain:</label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName?.(e.target.value)}
              placeholder="Masukkan nama Anda"
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                border: "1px solid #475569",
                background: "#1e293b",
                color: "white",
                fontSize: 14,
                width: "100%",
              }}
            />
          </div>

          {/* Game Selection */}
          {games.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
              <div style={{ fontSize: 18, marginBottom: 8 }}>Pilih Game:</div>
              <select
                value={selectedGameId || ""}
                onChange={(e) => setSelectedGameId(e.target.value)}
                style={{
                  padding: "8px 16px",
                  borderRadius: 8,
                  border: "none",
                  background: "#1e293b",
                  color: "white",
                  fontSize: 16,
                  minWidth: 200,
                }}
              >
                {games.map((game) => (
                  <option key={game.id} value={game.id}>
                    {game.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div style={{ fontSize: 14, color: "#94a3b8" }}>
              Tidak ada game yang tersedia. Game akan menggunakan pengaturan default.
            </div>
          )}

          {/* Start Button */}
          <button
            onClick={handleStartGame}
            style={{
              padding: "10px 24px",
              borderRadius: 8,
              border: "none",
              background: "#22c55e",
              color: "white",
              cursor: "pointer",
              fontSize: 16,
              marginTop: 8,
            }}
          >
            Start Game
          </button>

          {/* View Leaderboard Button */}
          {selectedGameId && (
            <button
              onClick={() => goLeaderboard?.()}
              style={{
                padding: "10px 24px",
                borderRadius: 8,
                border: "none",
                background: "#3b82f6",
                color: "white",
                cursor: "pointer",
                fontSize: 16,
                marginTop: 8,
              }}
            >
              View Leaderboard
            </button>
          )}
        </>
      )}
    </div>
  );
}
