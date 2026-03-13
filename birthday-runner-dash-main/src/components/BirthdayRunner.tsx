import { useState } from "react";
import GameMenu from "./game/GameMenu";
import GameCanvas from "./game/GameCanvas";

export type GameMode = "infinite" | "birthday";
export type GameScreen = "menu" | "playing" | "gameover" | "win";

const BirthdayRunner = () => {
  const [screen, setScreen] = useState<GameScreen>("menu");
  const [mode, setMode] = useState<GameMode>("infinite");
  const [finalScore, setFinalScore] = useState(0);

  const startGame = (selectedMode: GameMode) => {
    setMode(selectedMode);
    setFinalScore(0);
    setScreen("playing");
  };

  const handleGameOver = (score: number) => {
    setFinalScore(score);
    setScreen("gameover");
  };

  const handleWin = (score: number) => {
    setFinalScore(score);
    setScreen("win");
  };

  const backToMenu = () => setScreen("menu");

  if (screen === "menu") {
    return <GameMenu onStart={startGame} />;
  }

  if (screen === "gameover") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background select-none">
        <h1 className="text-5xl font-bold text-destructive">💥 Game Over 💥</h1>
        <p className="text-2xl text-foreground">Score: {finalScore}</p>
        <button
          onClick={backToMenu}
          className="rounded-lg bg-primary px-8 py-3 text-lg font-bold text-primary-foreground transition hover:opacity-90"
        >
          Voltar ao Menu
        </button>
      </div>
    );
  }

  if (screen === "win") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background select-none">
        <h1 className="text-5xl font-bold text-accent">🎉 PARABÉNS! 🎉</h1>
        <p className="text-2xl text-foreground text-center px-4">
          Feliz aniversário! Você venceu o jogo!
        </p>
        <p className="text-xl text-muted-foreground">Score: {finalScore}</p>
        <button
          onClick={backToMenu}
          className="rounded-lg bg-primary px-8 py-3 text-lg font-bold text-primary-foreground transition hover:opacity-90"
        >
          Voltar ao Menu
        </button>
      </div>
    );
  }

  return (
    <GameCanvas
      mode={mode}
      onGameOver={handleGameOver}
      onWin={handleWin}
    />
  );
};

export default BirthdayRunner;
