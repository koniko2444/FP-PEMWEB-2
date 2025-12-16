import Game from "../game";

interface GamePageProps {
  exitGame: () => void;
  gameId?: string;
  playerName?: string;
  onGameFinished: () => void;
}

export default function GamePage({
  exitGame,
  gameId,
  playerName,
  onGameFinished,
}: GamePageProps) {
  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <Game
        exitGame={exitGame}
        gameId={gameId}
        playerName={playerName}
        onGameFinished={onGameFinished}
      />
    </div>
  );
}
