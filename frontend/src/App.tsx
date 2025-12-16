import { useState, useEffect } from "react";
import HomePage from "./pages/HomePage";
import GamePage from "./pages/GamePage";
import LeaderboardPage from "./pages/LeaderboardPage";

export default function App() {
  const [route, setRoute] = useState<"home" | "game" | "leaderboard">("home");
  const [gameId, setGameId] = useState<string | undefined>(undefined);
  const [playerName, setPlayerName] = useState<string>("");

  // Check URL parameters untuk gameId (untuk integrasi dengan WordIT)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get("gameId");
    if (id) {
      setGameId(id);
      setRoute("game");
    }
  }, []);

  return (
    <>
      {route === "home" && (
        <HomePage
          playerName={playerName}
          setPlayerName={setPlayerName}
          startGame={(id?: string) => {
            if (id) setGameId(id);
            setRoute("game");
          }}
          goLeaderboard={() => setRoute("leaderboard")}
        />
      )}
      {route === "game" && (
        <GamePage
          exitGame={() => setRoute("home")}
          gameId={gameId}
          playerName={playerName}
          onGameFinished={() => setRoute("leaderboard")}
        />
      )}
      {route === "leaderboard" && (
        <LeaderboardPage
          goHome={() => setRoute("home")}
          playerName={playerName}
          gameId={gameId}
        />
      )}
    </>
  );
}
