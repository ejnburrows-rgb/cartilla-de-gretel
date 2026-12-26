import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { GameShell } from "@/components/cartilla/games/GameShell";
import { WordsPerMinuteGame } from "@/components/cartilla/games/CoreGames";
import { CowGame } from "@/components/cartilla/games/CowGame";
import { ButterflyGarden } from "@/components/cartilla/games/ButterflyGarden";
import { PAYASO_CHANO_SS } from "@/content/games/payaso-chano-ss";
import { MARIPOSAS_P, PALABRAS_MINUTO_P } from "@/content/games/core-games";
import { COW_GAMES } from "@/content/games/cow-game";
import type { GameContent } from "@/lib/games/gameContent";
import { ChanoScene } from "@/components/cartilla/games/chano/ChanoScene";

export const Route = createFileRoute("/cartilla/juego/$gameId")({
  component: Juego,
});

export const LIVE_GAMES: GameContent[] = [
  PAYASO_CHANO_SS,
  MARIPOSAS_P,
  PALABRAS_MINUTO_P,
  ...COW_GAMES,
];

const GAMES = new Map(LIVE_GAMES.map((game) => [game.id, game]));

function Juego() {
  const { gameId } = Route.useParams();
  const content = GAMES.get(gameId);

  if (!content) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center space-y-3">
          <p className="text-foreground/70 font-bold">Juego no encontrado.</p>
          <Link to="/cartilla/practica" className="text-sm font-bold text-primary underline">
            Volver a práctica
          </Link>
        </div>
      </main>
    );
  }

  if (content.type === "cow-game") return <CowGame content={content} />;

  if (content.id === "mariposas-p") {
    return (
      <ButterflyGarden
        backSlot={
          <Link
            to="/cartilla/practica"
            aria-label="Volver a práctica"
            className="grid h-12 w-12 place-items-center rounded-full bg-card text-foreground shadow-md"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden />
          </Link>
        }
      />
    );
  }

  // Payaso Chano is one full-screen illustrated scene (no shell, no mascot).
  if (content.type === "payaso-chano") return <ChanoScene content={content} />;

  return (
    <GameShell content={content}>
      <div className="flex justify-start">
        <Link
          to="/cartilla/practica"
          className="inline-flex items-center gap-2 text-sm font-bold text-foreground/60 hover:text-foreground"
          aria-label="Volver a práctica"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden /> Práctica
        </Link>
      </div>
      <WordsPerMinuteGame content={content} />
    </GameShell>
  );
}
