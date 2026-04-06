import { useEffect, useRef } from "react";

export default function Visualizer({ analyser, mode }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!analyser) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    analyser.fftSize = 2048;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    let particles = [];

    const draw = () => {
      requestAnimationFrame(draw);

      analyser.getByteTimeDomainData(dataArray);
      const avg = dataArray.reduce((a, b) => a + b, 0) / bufferLength;

      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const hue = avg;
      ctx.strokeStyle = `hsl(${hue},100%,60%)`;
      ctx.shadowBlur = 20;
      ctx.shadowColor = `hsl(${hue},100%,60%)`;

      // 🌊 Wave
      if (mode === "wave") {
        ctx.beginPath();
        let x = 0;
        let sliceWidth = canvas.width / bufferLength;

        for (let i = 0; i < bufferLength; i++) {
          let v = dataArray[i] / 128.0;
          let y = (v * canvas.height) / 2;

          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.stroke();
      }

      // 📊 Bars
      if (mode === "bars") {
        let barWidth = canvas.width / bufferLength;
        for (let i = 0; i < bufferLength; i++) {
          let height = dataArray[i];
          ctx.fillStyle = `hsl(${hue},100%,50%)`;
          ctx.fillRect(i * barWidth, canvas.height - height, barWidth, height);
        }
      }

      // 🎆 Particles
      if (avg > 140) {
        for (let i = 0; i < 5; i++) {
          particles.push({
            x: Math.random() * canvas.width,
            y: canvas.height / 2,
            size: Math.random() * 4 + 2,
            speedX: (Math.random() - 0.5) * 4,
            speedY: (Math.random() - 0.5) * 4,
            life: 50,
          });
        }
      }

      particles.forEach((p, i) => {
        ctx.fillStyle = "cyan";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        p.x += p.speedX;
        p.y += p.speedY;
        p.life--;

        if (p.life <= 0) particles.splice(i, 1);
      });
    };

    draw();
  }, [analyser, mode]);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={200}
      className="border border-cyan-400 rounded-xl"
    />
  );
}