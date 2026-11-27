import { type ReactNode, type RefObject } from "react";
import { motion } from "framer-motion";

/** Anything on the page you can pick up and move around (sticker, polaroid, note…). */
const Drag = ({
  children,
  className = "",
  rotate = 0,
  delay = 0,
  as = "span",
  constraints,
  style,
}: {
  children: ReactNode;
  className?: string;
  rotate?: number;
  delay?: number;
  as?: "span" | "figure" | "div" | "button";
  constraints?: RefObject<Element>;
  style?: React.CSSProperties;
}) => {
  const Comp = motion[as];
  return (
    <Comp
      drag
      dragMomentum={false}
      dragConstraints={constraints}
      dragElastic={0.15}
      whileDrag={{ scale: 1.08, rotate: 0, zIndex: 50, cursor: "grabbing" }}
      whileHover={{ scale: 1.05 }}
      initial={{ opacity: 0, scale: 0.6, rotate }}
      whileInView={{ opacity: 1, scale: 1, rotate }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 260, damping: 18, delay }}
      className={`${className} fx-drag cursor-grab touch-none select-none`}
      style={style}
    >
      {children}
    </Comp>
  );
};

export default Drag;
