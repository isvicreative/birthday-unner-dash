import type { GameMode } from "../BirthdayRunner";

interface GameMenuProps {
  onStart: (mode: GameMode) => void;
}

const GameMenu = ({ onStart }: GameMenuProps) => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background select-none">
      <h1 className="text-4xl md:text-6xl font-extrabold text-foreground text-center">
        🎂 Birthday Runner 🎂
      </h1>
      <p className="text-muted-foreground text-lg">Pule os obstáculos e corra!</p>
      <div className="flex flex-col gap-4">
        <button
          onClick={() => onStart("infinite")}
          className="rounded-lg bg-primary px-10 py-4 text-xl font-bold text-primary-foreground transition hover:opacity-90 active:scale-95"
        >
          🏃 Modo Infinito
        </button>
        <button
          onClick={() => onStart("birthday")}
          className="rounded-lg bg-secondary px-10 py-4 text-xl font-bold text-secondary-foreground transition hover:opacity-90 active:scale-95"
        >
          🎉 Modo Aniversário
        </button>
      </div>
      <p className="text-sm text-muted-foreground mt-4">
        Espaço / ↑ / Toque para pular
      </p>
    </div>
  );
};

export default GameMenu;
