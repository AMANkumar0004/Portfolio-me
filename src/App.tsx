// App.tsx
import { CustomCursor } from "./components/CustomCursor";
import { Hero } from "./components/Hero";
import { PageScroll } from "./components/PageScroll";

export default function App() { 
  return (
    <>
      <CustomCursor />
      <Hero />
      <PageScroll />
    </>
  );
}