import { useState, useEffect, useRef } from 'react';
import cursorSVG from './assets/Cursor.svg?no-inline';
import Pfp from './assets/Profile.png';
import { FaGithub } from "react-icons/fa";

const CURSOR_SIZE = 32;
const HOTSPOT = { x: CURSOR_SIZE / 2, y: 0 };

function mtAngle(current, target) {
  let d = target - current;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
}

const CustomCursor = () => {
  const ref = useRef(null);
  const raf = useRef(0);
  const mouse = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const smooth = useRef({ x: mouse.current.x, y: mouse.current.y });
  const prev = useRef({ x: mouse.current.x, y: mouse.current.y });
  const angle = useRef(0);
  const target = useRef(0);
  const cursorPositionKnown = useRef(false);
  const [hidden, setHidden] = useState(true);
  const [isTouchDevice, setIsTouchDevice] = useState(
    () => window.matchMedia('(pointer: coarse)').matches
  );

  useEffect(() => {
    const coarsePointer = window.matchMedia('(pointer: coarse)');
    const updatePointerType = () => setIsTouchDevice(coarsePointer.matches);

    updatePointerType();
    document.body.style.cursor = coarsePointer.matches ? '' : 'none';
    coarsePointer.addEventListener('change', updatePointerType);

    const onPointerChange = () => {
      document.body.style.cursor = coarsePointer.matches ? '' : 'none';
    };

    const onMove = e => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      if (!cursorPositionKnown.current) {
        cursorPositionKnown.current = true;
        smooth.current.x = e.clientX;
        smooth.current.y = e.clientY;
        prev.current.x = e.clientX;
        prev.current.y = e.clientY;
        setHidden(false);
      }
    };
    const onOut = e => { if (!e.relatedTarget && cursorPositionKnown.current) setHidden(true); };
    const onOver = () => { if (cursorPositionKnown.current) setHidden(false); };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseout', onOut);
    document.addEventListener('mouseover', onOver);
    coarsePointer.addEventListener('change', onPointerChange);

    const loop = () => {
      const el = ref.current;
      if (el) {
        smooth.current.x += (mouse.current.x - smooth.current.x) * 0.2;
        smooth.current.y += (mouse.current.y - smooth.current.y) * 0.2;
        const dx = mouse.current.x - prev.current.x;
        const dy = mouse.current.y - prev.current.y;
        if (Math.hypot(dx, dy) > 0.5)
          target.current = Math.atan2(dx, -dy) * (180 / Math.PI);
        angle.current += mtAngle(angle.current, target.current) * 0.15;
        el.style.left = `${smooth.current.x - HOTSPOT.x}px`;
        el.style.top  = `${smooth.current.y - HOTSPOT.y}px`;
        el.style.transformOrigin = `${HOTSPOT.x}px ${HOTSPOT.y}px`;
        el.style.transform = `rotate(${angle.current}deg)`;
        prev.current = { ...mouse.current };
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);

    return () => {
      document.body.style.cursor = '';
      coarsePointer.removeEventListener('change', updatePointerType);
      coarsePointer.removeEventListener('change', onPointerChange);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseout', onOut);
      document.removeEventListener('mouseover', onOver);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      style={{
        position: 'fixed', pointerEvents: 'none', zIndex: 2147483647,
        width: CURSOR_SIZE, height: CURSOR_SIZE, top: 0, left: 0,
        display: isTouchDevice ? 'none' : 'block',
        opacity: hidden ? 0 : 1, transition: 'opacity 0.2s ease',
      }}
    >
      <img src={cursorSVG} alt="" draggable={false} style={{ width: '100%', height: '100%' }} />
    </div>
  );
};

function setyearfooter() {
  const footer = document.getElementById('footer');
  if (footer) {
    const year = new Date().getFullYear();
    footer.textContent = 'Copyright © ' + year + ' Aaron - All Rights Reserved';
  }
}

function App() {
  const pfpRef = useRef(null);
  useEffect(() => {
    const pfp = pfpRef.current;
    if (!pfp) return;
    const center = { x: 0, y: 0 };
    const updateCenter = () => {
      const bounds = pfp.getBoundingClientRect();
      center.x = bounds.left + bounds.width / 2;
      center.y = bounds.top + bounds.height / 2;
    };
    const pointPfp = event => {
      const x = Math.max(-1, Math.min(1, (event.clientX - center.x) / (window.innerWidth / 2)));
      const y = Math.max(-1, Math.min(1, (event.clientY - center.y) / (window.innerHeight / 2)));
      pfp.style.transform = `perspective(500px) rotateY(${x * 16}deg) rotateX(${-y * 14}deg) rotateZ(${x * 8}deg) translate(${x * 14}px, ${y * 14}px)`;
    };
    updateCenter();
    pfp.style.transition = 'transform 180ms ease-out';
    document.addEventListener('pointermove', pointPfp);
    document.addEventListener('pointerdown', pointPfp);
    window.addEventListener('resize', updateCenter);
    return () => {
      document.removeEventListener('pointermove', pointPfp);
      document.removeEventListener('pointerdown', pointPfp);
      window.removeEventListener('resize', updateCenter);
    };
  }, []);
  setyearfooter();
  return (
    <>
      <CustomCursor/>
      <img ref={pfpRef} src={Pfp} alt="Profile"/>
      <h1>Aaron</h1>
      <p>I create a lot of stuff on my computer.</p>
      <p>Here are some things I have made:</p>
      <button onClick={() => {window.open("https://duocheater.com")}}>DuoCheater</button>
      <button onClick={() => {window.open("https://iamadumbass.com")}}>iamadumbass.com</button>
      <button onClick={() => {window.location.href="mailto:mail@aaronsstuff.com"}}>Contact me!</button>
      <footer style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        <span id="footer">Copyright &copy; 2026 Aaron - All Rights Reserved</span>
        <span aria-hidden="true">|</span>
        <a href="https://github.com/LegendAaronC" target="_blank" rel="noopener noreferrer" aria-label="Aaron's GitHub" style={{ color: 'inherit', display: 'inline-flex', alignItems: 'center' }}>
          <FaGithub size={18} />
        </a>
      </footer>
    </>
  )
}
export default App