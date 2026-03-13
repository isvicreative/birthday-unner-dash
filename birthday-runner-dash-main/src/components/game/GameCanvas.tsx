import { useEffect, useRef, useCallback } from "react";
import type { GameMode } from "../BirthdayRunner";
import playerSrc from "@/assets/player.png";
import obs1Src from "@/assets/obs1.png";
import obs2Src from "@/assets/obs2.png";
import obs3Src from "@/assets/obs3.png";
import obs4Src from "@/assets/obs4.png";

interface GameCanvasProps {
  mode: GameMode;
  onGameOver: (score: number) => void;
  onWin: (score: number) => void;
}

const GROUND_HEIGHT_RATIO = 0.15;
const PLAYER_WIDTH = 60;
const PLAYER_HEIGHT = 70;
const GRAVITY = 0.6;
const JUMP_FORCE = -13;
const BIRTHDAY_JUMP_FORCE = -16;
const BASE_SPEED = 4;
const BIRTHDAY_DURATION = 30;
const BIRTHDAY_LIVES = 3;

// Obstacle image sources
const OBS_SRCS = [obs1Src, obs2Src, obs3Src, obs4Src];

interface Obstacle {
  x: number;
  width: number;
  height: number;
  imgIndex: number;
}

const GameCanvas = ({ mode, onGameOver, onWin }: GameCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const W = canvas.width;
    const H = canvas.height;
    const groundY = H - H * GROUND_HEIGHT_RATIO;

    // Load images
    const playerImg = new Image();
    playerImg.src = playerSrc;

    const obsImgs = OBS_SRCS.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });

    let playerY = groundY - PLAYER_HEIGHT;
    let velY = 0;
    let isJumping = false;
    let score = 0;
    let speed = BASE_SPEED;
    let obstacles: Obstacle[] = [];
    let frameCount = 0;
    let startTime = Date.now();
    let running = true;
    let lives = mode === "birthday" ? BIRTHDAY_LIVES : 1;
    let invincibleUntil = 0; // timestamp for brief invincibility after hit

    const spawnInterval = () =>
      mode === "birthday" ? 220 : Math.max(40, 80 - score / 5);

    const jump = () => {
      if (!isJumping) {
        velY = mode === "birthday" ? BIRTHDAY_JUMP_FORCE : JUMP_FORCE;
        isJumping = true;
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jump();
      }
    };
    const handleTouch = (e: TouchEvent) => {
      e.preventDefault();
      jump();
    };

    window.addEventListener("keydown", handleKey);
    canvas.addEventListener("touchstart", handleTouch, { passive: false });

    const tick = () => {
      if (!running) return;

      const elapsed = (Date.now() - startTime) / 1000;
      const now = Date.now();

      if (mode === "birthday" && elapsed >= BIRTHDAY_DURATION) {
        cleanup();
        onWin(score);
        return;
      }

      if (mode === "infinite") {
        speed = BASE_SPEED + elapsed * 0.08;
      } else {
        speed = BASE_SPEED * 0.8;
      }

      velY += GRAVITY;
      playerY += velY;
      if (playerY >= groundY - PLAYER_HEIGHT) {
        playerY = groundY - PLAYER_HEIGHT;
        velY = 0;
        isJumping = false;
      }

      // Spawn
      frameCount++;
      if (frameCount % Math.floor(spawnInterval()) === 0) {
        const h = mode === "birthday" ? 25 + Math.random() * 20 : 30 + Math.random() * 40;
        const w = mode === "birthday" ? 40 : 25 + Math.random() * 20;
        const imgIndex = Math.floor(Math.random() * obsImgs.length);
        obstacles.push({ x: W, width: w, height: h, imgIndex });
      }

      obstacles = obstacles.filter((o) => {
        o.x -= speed;
        return o.x + o.width > -80;
      });

      score = Math.floor(elapsed * 10);

      // Collision
      const px = 50;
      const py = playerY;
      const hitboxShrink = mode === "birthday" ? 18 : 10;
      const isInvincible = now < invincibleUntil;
      
      if (!isInvincible) {
        for (let i = obstacles.length - 1; i >= 0; i--) {
          const o = obstacles[i];
          if (
            px + PLAYER_WIDTH - hitboxShrink > o.x &&
            px + hitboxShrink < o.x + o.width &&
            py + PLAYER_HEIGHT > groundY - o.height
          ) {
            lives--;
            if (lives <= 0) {
              cleanup();
              onGameOver(score);
              return;
            }
            // Remove the obstacle that hit and grant invincibility
            obstacles.splice(i, 1);
            invincibleUntil = now + 1500;
            break;
          }
        }
      }

      // --- Draw ---
      ctx.fillStyle = "#1a0a2e";
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = "#2d5a27";
      ctx.fillRect(0, groundY, W, H - groundY);

      ctx.strokeStyle = "#3a7a32";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();

      // Player (blink when invincible)
      const showPlayer = !isInvincible || Math.floor(now / 100) % 2 === 0;
      if (showPlayer) {
        if (playerImg.complete && playerImg.naturalWidth > 0) {
          ctx.drawImage(playerImg, px, py, PLAYER_WIDTH, PLAYER_HEIGHT);
        } else {
          ctx.fillStyle = "#e040fb";
          ctx.fillRect(px, py, PLAYER_WIDTH, PLAYER_HEIGHT);
        }
      }

      // Obstacles with images (bigger draw size)
      for (const o of obstacles) {
        const img = obsImgs[o.imgIndex];
        const drawW = o.width + 20;
        const drawH = o.height + 10;
        if (img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, o.x - 15, groundY - drawH, drawW, drawH);
        } else {
          ctx.fillStyle = "#e53935";
          ctx.fillRect(o.x, groundY - o.height, o.width, o.height);
        }
      }

      // HUD - Score
      ctx.fillStyle = "#fdd835";
      ctx.font = "bold 28px monospace";
      ctx.fillText(`Score: ${score}`, W - 220, 40);

      // HUD - Lives (hearts)
      if (mode === "birthday") {
        const remaining = Math.max(0, Math.ceil(BIRTHDAY_DURATION - elapsed));
        ctx.font = "bold 24px monospace";
        ctx.fillStyle = "#fff";
        ctx.fillText(`⏱ ${remaining}s`, W - 220, 72);

        // Draw hearts
        ctx.font = "32px serif";
        for (let i = 0; i < BIRTHDAY_LIVES; i++) {
          ctx.fillStyle = i < lives ? "#e53935" : "#555";
          ctx.fillText(i < lives ? "❤️" : "🖤", 20 + i * 42, 42);
        }
      }

      animFrameRef.current = requestAnimationFrame(tick);
    };

    const cleanup = () => {
      running = false;
      window.removeEventListener("keydown", handleKey);
      canvas.removeEventListener("touchstart", handleTouch);
      cancelAnimationFrame(animFrameRef.current);
    };

    animFrameRef.current = requestAnimationFrame(tick);
    return cleanup;
  }, [mode, onGameOver, onWin]);

  useEffect(() => {
    const cleanup = gameLoop();
    return () => cleanup?.();
  }, [gameLoop]);

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="block touch-none"
      style={{ width: "100vw", height: "100vh" }}
    />
  );
};

export default GameCanvas;
